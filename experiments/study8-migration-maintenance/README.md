# Checkpoint 1 to 2 change surface

Question: did the shorter deployed implementation make the next database migration change easier? All three checkpoint 1 submissions passed the same 39/39 official checks. The snapshots matched the graded source hashes (`snapshotMatches: true` in `follow-up/study-008/scb-results.json`).

| Setup | Production lines, 1 → 2 | Production churn (+/−) | Existing functions edited / new | Submitted test lines, 1 → 2 | Official checks at 2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stock | 492 → 670 | +180 / −2 | 2 / 9 | 0 → 0 | 59/62 |
| Deployed (everyday) | 322 → 443 | +123 / −2 | 3 / 10 | 258 → 444 (+186 / −0) | 59/62 |
| Superpowers | 398 → 566 | +177 / −9 | 2 / 10 | 390 → 638 (+248 / −0) | 54/62 |

**Finding:** the deployed version had the least production line churn, but it edited more pre-existing functions than stock and added the most new production functions (tied with Superpowers). It also grew its submitted test file by 186 lines; stock submitted no test file. These proxies do not establish that people found it easier to change. The evidence is mixed, so the claim that its shorter starting implementation was easier to maintain is **not demonstrated**.

The equal checkpoint 2 grades are also equal by named outcome: the stock and deployed rows each graded 62 tests, and their `outcomeHash` values match (`abaafefb2262cf29f42f7cad1214c01145514cf0e4791c60eeb5de47065c953e`). Both failed exactly `checkpoint_2-Core/test_transform_data`, `checkpoint_2-Functionality/test_transformations_applied_in_order`, and `checkpoint_2-Error/test_transform_target_column_not_exists`; neither skipped a test. `score.cjs` defines this SHA-256 over the sorted `(test name, status)` entries, so the matching hash checks all named statuses, not only the count.

The metric is deliberately small. `measure.cjs` compares only `migration_tool.py` and `tests/test_migration_tool.py` in the frozen checkpoint snapshots. Churn is the minimal insert/delete count from a line-level longest-common-subsequence diff. Function counts compare top-level `def` blocks by name and exact text; the script does not parse Python syntax or judge whether a refactor made logic easier to understand. `requirements.txt` was unchanged. Temporary directories, caches and task records in snapshots are excluded. A missing test file counts as zero submitted test lines. “Submitted tests” means candidate-authored tests, not the upstream grader.

Fresh rechecks were not run because generated submissions were kept static and outside participant-code execution. Official results supply the outcome comparison: checkpoint 2 has three new failures for both stock and deployed; Superpowers has eight. Test-line volume alone cannot predict this difference. The prior [SlopCodeBench pilot protocol](../../follow-up/study-008/slop.json) records the catalog and runner pins; upstream describes the benchmark as iterative specification refinement ([SlopCodeBench](https://github.com/SprocketLab/slop-code-bench)).

Churn and source metrics are indirect maintenance proxies, not human effort. Prior work notes that maintainability is difficult to measure directly and that studies use proxies such as development effort, maintenance data and subjective evaluation ([historical metrics and maintainability study](https://www.mdpi.com/2076-3417/10/13/4624)). A primary study of architectural smells explicitly measures effort through added, deleted and modified lines, while cautioning that its findings do not include developer input ([architectural smells and source changes](https://onlinelibrary.wiley.com/doi/10.1002/smr.2398)). SlopCodeBench frames its task as iterative specification refinement ([upstream benchmark](https://github.com/SprocketLab/slop-code-bench)); the local [pilot manifest](../../follow-up/study-008/slop.json) records the catalog and runner pins. This comparison has one task and one change per setup, no human time or comprehension measure, and no randomized repeated maintenance trial.

## Low-cost follow-up

Run one fixed maintenance request against fresh checkpoint 1 copies of stock and deployed, with two maintainers in randomized order. Use the same offline test oracle and record minutes to the first fully passing result, with a 30-minute cap per run. Prediction: if deployed is easier to change, both maintainers finish deployed faster than stock without more failed test runs. This is a small pilot, not a population estimate; it can falsify the directional claim for this task.

## Reproduce

From the harness repository root, with Node installed:

```powershell
node private/claude-day-benchmark/experiments/study8-migration-maintenance/measure.cjs
```

Pass a different frozen snapshot directory as the first argument if needed. The script reads files only; it does not import, run or test participant code. Compare the reported lines and function counts with the table above. The official pass counts and source-hash match flags are in `private/claude-day-benchmark/follow-up/study-008/scb-results.json`.
