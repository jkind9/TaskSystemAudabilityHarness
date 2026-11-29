# A two-line fix on the saved DAG submissions

The deployed worker’s first DAG submission missed one of 33 official checks. The failing check is named `test_stderr_validation`, but its first failing assertion reports an undefined variable, `exit_code`. The public specification describes the `equals` argument as `exit code`. The grader runs `equals(exit_code, ...)`. The worker implemented the spelling with a space. The experiment accepts both spellings in two existing lines of the expression evaluator. [Published specification](https://github.com/gabeorlanski/scb-problems/blob/9cd9ca3a51c3d3e2a99d2488a25baf73a2204451/dag_execution/checkpoint_1.md) · [Public test](https://github.com/gabeorlanski/scb-problems/blob/9cd9ca3a51c3d3e2a99d2488a25baf73a2204451/dag_execution/tests/test_checkpoint_1.py#L1223-L1290)

| Deployed DAG change | Unchanged snapshot | With alias | Changed named outcomes |
| --- | ---: | ---: | ---: |
| 1 | 32/33 | 33/33 | 1 |
| 2 | 38/41 | 39/41 | 1 |
| 3 | 47/51 | 48/51 | 1 |

All three unchanged replays matched every named outcome in their sealed grades. Across 125 collected check executions, only the three appearances of this one case changed. The first change reached a whole-checkpoint pass. Later changes still missed other requirements. This was a human-directed diagnostic after the official results were known. It used six fresh Docker grades and zero model tokens. The original comparative scores stay in the study. [Outcome changes and source hashes](results.json)

From this folder in the pilot’s Linux environment, run `python -B -m unittest -q test_replay` and `python -B replay.py` with the pinned runner’s virtual environment. The script copies the three frozen Windows submissions into temporary Linux directories. It verifies each source hash and the unchanged grade before recording any difference.
