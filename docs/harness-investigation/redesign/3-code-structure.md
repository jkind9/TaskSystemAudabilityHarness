# Code structure and upkeep

## What to do, and why

Warn when a changed function goes four levels deep so the author can see where to simplify it. Let a clear function stay long because a line limit missed 21 of 24 deep functions here. Judge upkeep by asking someone else to make the next change and run the old tests.

## What we knew

The harness records work and runs a queue. It blocks growth past 800 lines and new six-line copies involving production code. Neither catches four decisions inside one another. In [two earlier runs](../next-version/final-coding.md) on a Python completion tool, functions scoring above ten held 75% and 77% of total complexity. That score counts possible paths. It gives no location in the closing note. Neither run tested the next edit.

## What the research says

- [Sjøberg et al., 2013](https://www.sintef.no/en/publications/publication/0198cc4d73b1-a068fcc7-d14b-4d1f-b01f-a7ef5d88aa26/) timed six developers on four Java systems. Across 298 edited files, zero of 12 design problems predicted significantly more time after allowing for file size and changes. [Soh et al., 2016](https://ir.cwi.nl/pub/25393) split the same work into activities. Design problems outweighed file size for two of four activities, editing and navigation. Change size mattered most for all four. Both papers were peer reviewed.
- Four 2026 preprints below lack confirmed peer review. [SWE-CI](https://arxiv.org/html/2603.03823v1) followed 100 tasks spanning 71 commits on average. Most models kept old tests passing throughout on under 25% of cases. Two exceeded 50%. This measures breakage over time. It cannot show that nesting caused it.
- [CodeThread](https://arxiv.org/abs/2606.21804) compared four agents across four benchmarks. On agent-written starting code, follow-up success fell by up to 13.1 percentage points against human code. Four of 16 comparisons tied or improved. Input checks and error handling explained failures better than standard code scores.
- [Chapados et al.](https://chapados.ca/papers/chapados2026metrics.pdf) tried four models on 35 problems with three to eight stages and two seeds. With feedback naming complex functions, agents revisited 87–94% of flagged functions. With reminders alone the paper reports 1–18% across benchmarks. A helper called once can lower the score while leaving every decision in place. Check whether its name explains a separate job.
- [Cleanup study](https://arxiv.org/abs/2612.01914) compared six approaches across 42 tasks, three models and 2,268 runs. A final pass changed little. Cleaning up when problems appeared cost about 25% less than the strongest periodic schedule. Functional scores ranged from 70% to 76%.
- [LMPL 2025 workshop paper](https://namin.seas.harvard.edu/pubs/lmpl-modularity.pdf) tried four edits twice each with and without a module description. On filtering, both unaided runs changed the demo. With the description only the store changed. Review status unclear. No evidence found ranking examples, module plans, rules, automatic warnings and cleanup together on later editing time.

## What we tested

Rules set before testing.

1. Warn above three nested control statements. On four successive nested conditions, warn only on the fourth. Stay quiet for four early returns. Drop on any error or if neither original saved Python run has a hit.
2. Substitute a length warning above 50 physical lines. Drop if it misses a deep function or flags a flat one in the examples or either saved run. Depth is the owner's target here. Neither test measures effort.
3. Put directory exclusions before descent in the lab's file scan. Keep only if maximum control depth falls, no helper is added, and the old and new scans give the expected paths and sizes on a temporary tree. Require the harness suite too.

**Results.** All three repeats agreed. The four stages reached depths 1, 2, 3 and 4. Early returns reached 1. A 51-line straight function reached 0. Depth warned only at stage four. Length warned only on the straight function.

| Saved Luna run | Functions | Depth above 3 | Over 50 lines | Both | Peak depth |
|---|---:|---:|---:|---:|---:|
| Plain | 27 | 8 | 1 | 1 | 8 |
| Earlier harness | 40 | 16 | 3 | 2 | 12 |

Depth passed as a detector. Length failed and was discarded. It even flagged a 61-line function at depth zero. Python counts each `elif` as another `if`, which can overstate visual depth. These two runs cannot establish a harness effect.

The scan passed. Both versions returned only `b.py` (802 lines) and `src/a.js` (801) from eight files. Depth fell from 4 to 2 with no new helper. This counts the old `else if` as nested too. The patch applied against the clean index. Of 449 tests, 447 passed and two skipped.

## Decisions for the new harness

| Decision | What exactly | Evidence and strength | Patch | Files | Required tests | Undo |
|---|---|---|---|---|---|---|
| Change | Warn once per changed function above three levels. Show file, line and depth. Drop the closing complexity percentage. | Direct detection, weak on effort | none | checks/complexity.py, task-system/lean.js | four stages, early exits, test_lean_checks | restore percentage |
| Change | Warn on growth past 800 lines. Drop the block and any proposed function length cap. | Weak for files, direct misses for functions | none | scripts/hooks/file-size-gate.js, lean.js | adapt test_size_gate_scope and test_lean_flow to require notice | restore block |
| Keep | Block new production copies of six meaningful lines. Report test copies. | Existing protection, benefit unmeasured here | none | checks/duplicates.cjs | test_lean_checks, test_lean_flow | switch to notice |
| Add | Warn reviewers to try early exits before splitting a function solely for a score. | One tested example | [scan](patches/3-scan.patch) | task-system/file-size.js | measure.cjs and full suite | reverse patch |

**Layout under task-system/.** Let `task.js` dispatch commands. Give `board.js` record reads and writes, `claim.js` ownership, `queue.js` ordering and `queue-hold.js` dependency decisions. Let `verified-check.js` run checks, `evidence.js` record their inputs and results, and `closing-report.js` format the answer. Keep measurements in sibling `checks/`. Hooks call the same checks. Keep each decision path within three levels. Test claims and holds together with test_queue_claims and test_queue_hold.

## Not settled

Would warnings save work or scatter it? Replay one fifth edit blind on matched versions. Count old and new tests passed, lines changed, files opened and tokens. Ask the owner to rank three anonymous pairs before making any warning compulsory. No preference assumed.

## How to repeat it

From the review root run the following with Node 22.23.5 and Python 3.12. Apply the patch once in a clean lab at `1c82b25` before the Node checks.

```
git -C private/lab-3-code apply ../../docs/harness-investigation/redesign/patches/3-scan.patch
python tools/redesign/3-code/measure.py
node --expose-internals tools/redesign/3-code/measure.cjs
node tools/redesign/run-harness-tests.cjs private/lab-3-code
```

[Measurements](../../../kept-data/redesign/3-code/results.json) give start line, physical length and depth for every top-level source file's functions except test files. Replay needs private/discern/coding/campaigns/next-final-coding. No live workers ran. Three pairs at the earlier 6.03 million tokens per pair would cost about 18 million against 8 million available. New worker tokens used were zero.
