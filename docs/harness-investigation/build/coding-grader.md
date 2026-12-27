# A coding grader without admin rights · coding-grader

**It works. Coding can be measured on this PC without Docker.** The official grader now runs in WSL as the normal user. Each graded program runs in a sandbox called bubblewrap, which Ubuntu already had.

| Practice problem | Authors' program | Their program before the change | Program that does nothing |
|---|---|---|---|
| dag_execution, of 41 | 41, 41, 41 | 33, 33, 33 | 0, 0, 0 |
| etl_pipeline, of 73 | 73, 73, 73 | 73, 73, 73 | 0, 0, 0 |
| database_migration, of 62 | 62, 62, 62 | 48, 48, 48 | 0, 0, 0 |
| file_backup, of 50 | 50, 50, 50 | 34, 34, 34 | 0, 0, 0 |

All 36 gradings were valid and each repeated exactly. A program inside the sandbox could not open the Windows drives, the home folder or the network. It could open its own folder, which shows the probe works. Packages a program asks for are downloaded before any of its code runs.

## First real runs on Haiku

Workers now run on Claude Haiku 5.5 as well as Codex. Four practice sessions finished and were graded.

| | dev `c423e6b` | Candidate `bcadb77` |
|---|---:|---:|
| dag_execution, checks passed | 29 of 41 | 32 of 41 |
| dag_execution, tokens in millions | 7.43 | 3.67 |
| file_backup, checks passed | 31 of 50 | 4 of 50 |
| file_backup, tokens in millions | 4.19 | 2.53 |

The candidate's 4 of 50 came from a fault in the build. An unreadable temporary folder stopped it after the first of two items. [fix-unreadable](fix-unreadable.md) repairs that in `2f06f5c`. **The repair has not been shown in a full session yet.** A second practice run hit the usage limit and none of its four sessions finished. `practice-again` repeats it.

## Before the freeze

The comparison guide caps coding at 55 million tokens. At these sizes 16 sessions need about 71 million. Raise the cap to 100 million before the freeze.

## Limits

- Four sessions say nothing about which build codes better.
- Scores from this grader should not be compared with those from the Docker grader used earlier.
- I never opened the eight reserved problems. Scripts wrote out their prompts and checked that both requests are there.

## Evidence

- `coding_grade.py calibrate` · exit 0 · 180 s · `private/redesign-logs/coding-grader/calibrate-2.json` · `92f7987cb6e28b145ea4fdbeb18e1c34980e73d259d6ab4cc9ab42a1b13d058e`. The first calibration failed on file_backup because the official tests needed a package that had not been downloaded.
- `coding.cjs run --name practice-haiku` · exit 0 · 17.8 million tokens of a 20 million cap
- `coding.cjs grade practice-haiku` · exit 0 · `891471a2cfc7b84c3dc0705ae1c0bde4f70fa61af26c40ab3bc3137242689979`
- `coding.cjs run --name practice-haiku-2` · stopped at the usage limit · 6.1 million tokens · no valid session

[Set-up steps](../../../tools/discern/README.md#coding) · [Grader](../../../tools/discern/coding_grade.py) · Task 210
