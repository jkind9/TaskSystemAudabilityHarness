import hashlib
import json
import unittest
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import scbench_grade as grader
import regression_replay
import evidence
import pilot_anchor


class GradeTests(unittest.TestCase):
    def test_pilot_comparison_counts_cache_once_and_preserves_unmatched_names(self):
        row = {"arm": "stock", "checkpoint": 1, "scbench": {}, "gradedAfterTimeout": False,
               "usage": {"totals": {"input_tokens": 12, "cached_input_tokens": 9, "output_tokens": 4, "reasoning_output_tokens": 2},
                         "sessions": {"run": {"usage": {"total_tokens": 16}}}}}
        self.assertEqual(pilot_anchor.pilot_row(row)["rawTokens"], 16)
        row["usage"]["totals"]["input_tokens"] += 9
        with self.assertRaisesRegex(ValueError, "native session totals"):
            pilot_anchor.pilot_row(row)
        row["usage"] = None
        self.assertIsNone(pilot_anchor.pilot_row(row)["rawTokens"])
        result = pilot_anchor.overlap({"a": "failed", "b": "passed", "c": "passed"}, {"a": "passed", "c": "failed", "d": "skipped"})
        self.assertEqual((result["common"], result["pilotOnly"], result["liveOnly"]), (2, ["b"], ["d"]))
        self.assertEqual((result["failedThenPassed"], result["passedThenFailed"]), (["a"], ["c"]))

    def test_evidence_archives_source_and_tests_without_profiles_or_venvs(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            for name in ("app.py", "requirements.txt", "tests/test_app.py", ".claude/settings.json", ".venv/lib/internal.py",
                         ".git/config", "binary.exe", "secrets/Credentials.json", "home/receipt.json"):
                file = folder / name
                file.parent.mkdir(parents=True, exist_ok=True)
                file.touch()
            self.assertEqual(set(dict(evidence.submitted(folder))), {"app.py", "requirements.txt", "tests/test_app.py"})

    def test_fourway_archive_keeps_receipts_public_evidence_traces_and_filtered_sources(self):
        protocol = {"id": "study8-four-arm-fixture", "candidateRevision": "a" * 40,
                    "arms": ["stock", "candidate"], "conditions": ["medium", "queued-edits"]}
        with TemporaryDirectory() as temp:
            base = Path(temp)
            run_root, stage = evidence.fourway_paths(protocol, base)
            run_root.mkdir()
            readiness = stage / "four-readiness.json"
            readiness.parent.mkdir()
            trace = stage / "rehearsal/candidate-receipts/worker.events.jsonl"
            trace.parent.mkdir(parents=True)
            trace.write_text('{"type":"system"}\n')
            readiness.write_text(json.dumps({"candidate": {"revision": protocol["candidateRevision"], "filesSha256": "b" * 64},
                                             "noModelHookProbe": {"eventsSha256": hashlib.sha256(trace.read_bytes()).hexdigest()}}))
            run_id = run_root.name
            work_id = "r1-medium-stock"
            work = run_root / work_id / "repo"
            (work / "src").mkdir(parents=True)
            (work / "src/app.js").write_text("module.exports = 1;\n")
            (work / ".claude").mkdir()
            (work / ".claude/settings.json").write_text("{}")
            (work / ".venv").mkdir()
            (work / ".venv/secret.txt").write_text("private")
            receipt = run_root / f"{work_id}.json"
            receipt.write_text(json.dumps({"run": work_id, "status": "completed", "sessions": {"worker": {}}}))
            event = run_root / "private-receipts" / work_id / "worker.events.jsonl"
            event.parent.mkdir(parents=True)
            event.write_text('{"type":"user"}\n')
            public_id = "dag_execution-1-stock"
            public_receipt = run_root / "public" / f"{public_id}.json"
            public_receipt.parent.mkdir()
            public_receipt.write_text(json.dumps({"run": public_id, "status": "completed", "sessions": {"worker": {}}}))
            public_event = run_root / "public/private-receipts" / public_id / "worker.events.jsonl"
            public_event.parent.mkdir(parents=True)
            public_event.write_text('{}\n')
            (run_root / "public/grades").mkdir()
            grade = run_root / f"public/grades/{public_id}.json"
            grade.write_text('{"valid":true}')
            (run_root / "public/grade-evidence-stock.json").write_text('{"valid":true}')
            repeated = run_root / "public/replays" / grade.name
            repeated.parent.mkdir()
            repeated.write_text('{"valid":true}\n')
            snapshot = run_root / "public/snapshots" / public_id / "src"
            snapshot.mkdir(parents=True)
            (snapshot / "main.py").write_text("print('ok')\n")
            progress = {"id": run_id, "candidate": {"revision": protocol["candidateRevision"], "filesSha256": "b" * 64},
                        "completed": [work_id], "ended": 1,
                        "public": {"status": "completed", "valid": True, "completed": [public_id], "active": []}}
            (run_root / "progress.json").write_text(json.dumps(progress))

            summary_file = base / "public-replay.json"
            proof = {"run": run_id, "candidate": protocol["candidateRevision"], "decision": "completed",
                     "arms": {"stock": {"status": "matched", "originalGradeSha256": hashlib.sha256(grade.read_bytes()).hexdigest(),
                                        "replayGradeSha256": hashlib.sha256(repeated.read_bytes()).hexdigest()},
                              "candidate": {"status": "absent"}}}
            summary_file.write_text(json.dumps(proof))
            entries = dict(evidence.fourway_materials(protocol, run_root, stage, summary_file))
            self.assertIn("four-way/custom/receipts/r1-medium-stock.json", entries)
            self.assertIn("four-way/custom/events/r1-medium-stock/worker.events.jsonl", entries)
            self.assertIn("four-way/custom/submissions/r1-medium-stock/src/app.js", entries)
            self.assertIn("four-way/public/grades/dag_execution-1-stock.json", entries)
            self.assertIn("four-way/public/replays/dag_execution-1-stock.json", entries)
            self.assertEqual(entries["four-way/public/public-replay.json"], summary_file)
            self.assertIn("four-way/public/events/dag_execution-1-stock/worker.events.jsonl", entries)
            self.assertIn("four-way/public/snapshots/dag_execution-1-stock/src/main.py", entries)
            self.assertIn("four-way/candidate-preflight/worker.events.jsonl", entries)
            self.assertFalse(any("secret" in name or ".claude" in name or ".venv" in name for name in entries))
            summary = evidence.phase_summary(protocol, base)["four-way"]
            self.assertEqual((summary["candidateRevision"], summary["candidateTreeSha256"], summary["publicStatus"]),
                             (protocol["candidateRevision"], "b" * 64, "completed"))
            repeated.write_text('{}')
            with self.assertRaisesRegex(ValueError, "Public replay summary hash"):
                dict(evidence.fourway_materials(protocol, run_root, stage, summary_file))
            grade.unlink()
            with self.assertRaisesRegex(ValueError, "Graded public case"):
                dict(evidence.fourway_materials(protocol, run_root, stage))
            progress["candidate"]["filesSha256"] = "c" * 64
            (run_root / "progress.json").write_text(json.dumps(progress))
            with self.assertRaisesRegex(ValueError, "candidate source hashes"):
                dict(evidence.fourway_materials(protocol, run_root, stage))

    def test_archive_retains_original_queue_roles_and_handles_an_interrupted_receipt(self):
        with TemporaryDirectory() as tmp:
            root, item = Path(tmp), "r1-queue-stock"
            log = root / "private-receipts" / item
            log.mkdir(parents=True)
            roles = ["worker", "reader", "maintainer", "owner", "peer", "resumedIdle", "resumedDeferred"]
            case = {"run": item, "status": "completed", "sessions": dict.fromkeys(roles, {})}
            receipt = root / f"{item}.json"
            receipt.write_text(json.dumps(case))
            for role in roles:
                (log / f"{role}.events.jsonl").write_text("{}\n")
            entries = dict(evidence.receipt_materials(root, item, "original"))
            self.assertEqual({f"original/events/{item}/{role}.events.jsonl" for role in roles},
                             {key for key in entries if "/events/" in key})
            (log / "peer.events.jsonl").unlink()
            with self.assertRaisesRegex(ValueError, "Missing declared role trace"):
                dict(evidence.receipt_materials(root, item, "original"))
            case.update(status="controller error", sessions={}, usage={"sessions": [{"processes": ["owner"]}]})
            receipt.write_text(json.dumps(case))
            self.assertEqual(len(dict(evidence.receipt_materials(root, item, "original"))), 2)
            case["usage"]["sessions"] = []
            receipt.write_text(json.dumps(case))
            self.assertEqual(list(dict(evidence.receipt_materials(root, item, "original"))), [f"original/receipts/{item}.json"])
            case["sessions"] = {"../elsewhere": {}}
            receipt.write_text(json.dumps(case))
            with self.assertRaisesRegex(ValueError, "Unexpected role name"):
                dict(evidence.receipt_materials(root, item, "original"))

    def test_evidence_archive_verifies_member_hashes_and_excludes_homes(self):
        with TemporaryDirectory() as temp:
            archive = Path(temp) / "evidence.zip"
            data = b"receipt\n"
            manifest = {"four-way/progress.json": {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}}
            with zipfile.ZipFile(archive, "w") as output:
                output.writestr("four-way/progress.json", data)
                output.writestr("manifest.json", json.dumps(manifest))
            self.assertEqual(evidence.verify_archive(archive), 1)
            with zipfile.ZipFile(archive, "w") as output:
                output.writestr("four-way/progress.json", b"tampered\n")
                output.writestr("manifest.json", json.dumps(manifest))
            with self.assertRaisesRegex(ValueError, "hash or byte count differs"):
                evidence.verify_archive(archive)
            with zipfile.ZipFile(archive, "w") as output:
                output.writestr("worker/home/.claude/credentials.json", data)
                output.writestr("manifest.json", json.dumps({"worker/home/.claude/credentials.json": {
                    "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}}))
            with self.assertRaisesRegex(ValueError, "excluded or unsafe path"):
                evidence.verify_archive(archive)

    def test_counterfactual_grades_previous_source_with_current_checkpoint(self):
        with TemporaryDirectory() as folder:
            base = Path(folder)
            previous = base / "live/snapshots/dag_execution-1-stock"
            previous.mkdir(parents=True)
            (previous / "app.py").write_text("print('previous')\n")
            with patch.object(regression_replay, "LIVE", base / "live"), patch.object(regression_replay, "WORK", base / "work"), \
                    patch.object(regression_replay, "grade", return_value={"valid": True}) as grade:
                regression_replay.compare("dag_execution", 2, "stock")
                source, _, name, checkpoint = grade.call_args.args
                self.assertEqual((name, checkpoint), ("dag_execution", 2))
                self.assertEqual((source / "app.py").read_text(), "print('previous')\n")
                with self.assertRaises(ValueError):
                    regression_replay.compare("dag_execution", 1, "stock")

    def test_separate_passing_failing_skipped_and_infrastructure(self):
        rows = {"tests": {"checkpoint_2-Core": {"passed": ["a"], "failed": ["b"], "skipped": ["c"]},
                          "checkpoint_1-Regression": {"passed": ["a"]}}}
        found = grader.evaluation_rows(rows)
        self.assertEqual(len(found), 4)
        self.assertEqual(found["checkpoint_2-Core/c"], "skipped")
        self.assertEqual(found["checkpoint_2-Core/b"], "failed")
        self.assertEqual(grader.evaluation_rows({"infrastructure_failure": True}), {})

    def test_atomic_summary_replaces_existing_result(self):
        with TemporaryDirectory() as folder:
            target = Path(folder) / "grade/summary.json"
            grader.save(target, {"valid": False})
            first = grader.digest(target)
            grader.save(target, {"valid": True})
            self.assertNotEqual(first, grader.digest(target))
            self.assertEqual(grader.json.loads(target.read_text()), {"valid": True})
            self.assertEqual(list(target.parent.iterdir()), [target])


if __name__ == "__main__":
    unittest.main()
