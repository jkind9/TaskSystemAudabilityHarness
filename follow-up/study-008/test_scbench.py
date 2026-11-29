import unittest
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
            for name in ("app.py", "requirements.txt", "tests/test_app.py", ".claude/settings.json", ".venv/lib/internal.py", ".git/config", "binary.exe"):
                file = folder / name
                file.parent.mkdir(parents=True, exist_ok=True)
                file.touch()
            self.assertEqual(set(dict(evidence.submitted(folder))), {"app.py", "requirements.txt", "tests/test_app.py"})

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
