# Contract-derived tests: experiment folder

This folder tests one idea before anything changes in the harness. The idea: a worker can derive cheap negative and regression tests from a problem's public spec (the contract). We judge each test by running it twice on the clean reference solution, where it must pass, and twice on faulty code, where it should fail. Nothing in `harness/` was changed. The findings are in [REPORT.md](REPORT.md).

## Layout

| Path | What it holds |
| --- | --- |
| `pinned/` | Three SlopCodeBench problems copied from the pinned catalog (commit 9cd9ca3): specs, reference solutions, hidden tests. `pinned/prompts/` holds the exact rendered prompts the Study 8 workers saw. |
| `snapshots/` | The 18 Study 8 submissions (3 problems × checkpoints 1–2 × 3 setups), copied from `C:\tmp\h6\study8-slop-20261129` without virtual environments. Every file matches the graded SHA-256 in `follow-up/study-008/scb-results.json`. |
| `faults/` | 26 seeded faults, each changing one behaviour of a checkpoint 1 reference, plus 8 of them seeded again in the checkpoint 2 references (ids ending `_cp2`). Built by `tools/faults.py build`; each is tagged by whether the spec states, implies or omits the behaviour. |
| `contract/` | Trial prompts. `frame.md` wraps every condition. `baseline.md`, `procedure.md`, `inferred.md` and `references.md` are the instructions compared. |
| `trial/<problem>/<condition>-<n>/` | One Haiku call each: the prompt, the CLI's JSON response with token usage, the test file it wrote (`suite.py`), its notes and `scores.json`. |
| `derived/minimal/` | A hand-written minimal suite per problem. Not blind: written after reading the hidden tests. It serves as a template and a ceiling. |
| `results/` | Grader replay, fault grades, workers' own test replay, scoring logs, hand rulings (`adjudication.json`) and `summary.json`. |
| `research/web.md` | Cited web research. |

Git ignores `pinned/`, `snapshots/` and `faults/` because they are copies of third-party code. It also ignores the trial's `suite.py` files, which are model output kept on disk as evidence. Rebuild `pinned/` from the WSL catalog at `/tmp/harness-scbench-20261128/catalog` (commit 9cd9ca3). Copy `snapshots/` from `C:\tmp\h6\study8-slop-20261129`; the submitted programs are also in `private/study8-evidence.zip`. Rebuild `faults/` with `tools/faults.py build`.

## How to rerun

The tests run on the grader's Python 3.12 inside WSL (`/tmp/harness-scbench-20261128/runner/.venv`, read-only use). Nothing here needs Docker.

~~~sh
tools/py.sh tools/check_grader.py        # local hidden-grader replay equals the 18 official failure sets
tools/py.sh tools/faults.py build        # rebuild faults/
tools/py.sh tools/grade_faults.py        # hidden-grader result for each fault
python tools/trial.py 3                  # Haiku trial (Windows Python, pinned Claude CLI); resumes
tools/wsl-score.sh trial/*/*/suite.py derived/minimal/*/suite.py   # score from a copy on WSL disk
tools/py.sh tools/own_tests.py           # workers' own checkpoint 1 tests on their checkpoint 2 code
tools/py.sh tools/analyse.py             # results/summary.json and tables
~~~

The trial calls `claude -p` with `--tools ""` and `--setting-sources ""`. That loads no CLAUDE.md, hooks or skills, and a probe confirmed it. The run uses the existing sign-in; no credentials were copied.
