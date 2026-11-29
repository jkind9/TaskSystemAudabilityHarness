import importlib.util
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch


spec = importlib.util.spec_from_file_location("public_replay", Path(__file__).with_name("public-replay.py"))
replay = importlib.util.module_from_spec(spec)
spec.loader.exec_module(replay)


class PublicReplayTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.temp = Path(temp.name)
        self.protocol = replay.read(replay.HERE / "four-protocol.json")
        self.root, stage = replay.evidence.fourway_paths(self.protocol, self.temp)
        self.root.mkdir()
        stage.mkdir()
        self.names = {f"case-{n}" for n in range(33)}
        candidate = {"revision": self.protocol["candidateRevision"], "filesSha256": "a" * 64}
        ready = {"protocol": self.protocol["id"], "candidate": candidate, "noModelHookProbe": {"checks": {"passed": True}},
                 "controller": [["four-protocol.json", replay.grader.digest(replay.HERE / "four-protocol.json")]]}
        replay.grader.save(stage / "four-readiness.json", ready)
        self.arm = "stock"
        self.key = "dag_execution-1-stock"
        self.public = {"status": "completed", "completed": [self.key],
                       self.arm: {"gradeValid": True, "evaluationHash": "receipt"}}
        self.state = {"id": self.root.name, "candidate": candidate, "ended": 1, "public": self.public}
        self.original = self.root / "public/grades" / (self.key + ".json")
        self.source = self.root / "public/snapshots" / self.key
        self.source.mkdir(parents=True)
        (self.source / "app.py").write_text("print(1)\n")
        tests = dict.fromkeys(self.names, "passed")
        tests["case-0"] = "failed"
        self.grade = {"problem": "dag_execution", "checkpoint": 1, "valid": True, "collected": 33, "tests": tests,
                      "evaluationHash": "receipt", "metrics": {"passed_tests": 32, "total_tests": 33}}
        replay.grader.save(self.original, self.grade)
        self.save_state()

    def save_state(self):
        replay.grader.save(self.root / "progress.json", self.state)

    def test_checks_all_names_and_records_equal_totals_with_changed_cases(self):
        repeated = self.root / "public/replays" / self.original.name
        def grade(problem, number, arm, replay=False):
            self.assertEqual((problem, number, arm, replay), ("dag_execution", 1, "stock", True))
            repeated.parent.mkdir(exist_ok=True)
            repeated.write_text(json.dumps(self.grade))
        with patch.object(replay.grader, "live", side_effect=grade):
            before = replay.compare_arm(self.root, self.public, self.arm, self.names)
            self.assertEqual((before["status"], before["matching"]), ("matched", 33))
            self.grade["tests"].update({"case-0": "passed", "case-1": "failed"})
            after = replay.compare_arm(self.root, self.public, self.arm, self.names)
            self.assertEqual((after["status"], after["matching"]), ("mismatch", 31))
            self.assertEqual(after["changed"]["case-0"], ["failed", "passed"])
            self.assertNotEqual(after["originalGradeSha256"], after["replayGradeSha256"])
            self.grade["tests"]["other"] = self.grade["tests"].pop("case-4")
            with self.assertRaisesRegex(ValueError, "Invalid named test outcomes"):
                replay.compare_arm(self.root, self.public, self.arm, self.names)

    def test_rejects_active_or_unsealed_run_and_records_skipped_absent_or_ungraded(self):
        self.assertEqual(replay.decision(self.root, self.protocol), self.public)
        self.state["ended"] = None
        self.save_state()
        with self.assertRaisesRegex(ValueError, "terminal"):
            replay.decision(self.root, self.protocol)
        self.state["ended"] = 1
        self.state["candidate"]["filesSha256"] = "b" * 64
        self.save_state()
        with self.assertRaisesRegex(ValueError, "sealed"):
            replay.decision(self.root, self.protocol)
        with patch.object(replay.grader, "live") as grade:
            public = {"status": "skipped", "reason": "shared dollar reservation"}
            self.assertEqual(replay.compare_arm(self.root, public, "stock", set()), public)
            self.assertEqual(replay.compare_arm(self.root, self.public, "candidate", self.names)["status"], "absent")
            self.original.unlink()
            self.public["stock"] = {"gradeValid": False, "stopReason": "no launch"}
            self.assertEqual(replay.compare_arm(self.root, self.public, "stock", self.names)["status"], "ungraded")
            grade.assert_not_called()

    def test_failure_still_writes_comparison_for_every_arm(self):
        target = self.temp / "summary.json"
        rows = [{"status": s} for s in ("matched", "mismatch", "absent", "ungraded")]
        with (patch.object(replay, "canonical", return_value=self.names), patch.object(replay, "compare_arm", side_effect=rows),
              patch.object(replay.grader, "LIVE"), patch.object(replay.grader, "WORK"), patch.object(replay.grader, "PLAN", {})):
            with self.assertRaisesRegex(ValueError, "did not reproduce"):
                replay.run(self.root, target)
        result = replay.read(target)
        self.assertEqual(result["run"], self.root.name)
        self.assertEqual([result["arms"][arm] for arm in self.protocol["arms"]], rows)


if __name__ == "__main__":
    unittest.main()
