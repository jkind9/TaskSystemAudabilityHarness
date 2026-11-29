# Can a worker derive cheap negative and regression tests from the public contract?

Tested on 29 November 2026 in `experiments/contract-tests/` of the Claude day benchmark worktree. Nothing in `harness/` was changed. The questions were:
- Is the idea feasible?
- Does it work reliably?
- Does it improve token use or results?
- What does it cost?

The test used three Study 8 misses: the ETL missing-column rename, backup glob semantics and nested configuration defaults. Every derived test ran twice on the clean reference solution and twice on faulty code. The faulty code came in two forms: the 18 saved Study 8 submissions and 34 seeded faults.

Terms used below:
- **Sound:** a test passes on both runs against the clean reference.
- **Caught:** at least one sound test fails on both runs against a fault.
- **Own-code signal:** a sound test fails on a Study 8 submission, so its worker would have seen a red test on its own code.

## Short answer

- **Feasible and cheap.** One Haiku call per checkpoint spec turns the spec into a pytest file of 28–90 tests. Across the 32 usable files, 95% of tests are sound (1,759 of 1,849).
  - The rule checklist costs about 34% more raw tokens than a plain "write tests" prompt: 62k against 46k per call.
  - For scale, one Study 8 checkpoint cost a worker about 1.3M raw tokens.
- **The checklist helps on stated rules.** It catches 90% of seeded stated-rule faults against 76% for the plain prompt, and gives 2.3 times as much own-code signal (49 failing sound tests against 21).
  - Part of the gap is one baseline call that returned a file that does not parse.
  - Leaving that suite out, stated-fault detection is 87% against 90%.
- **Of the three named misses, only one is a stated rule.**
  - **Nested defaults:** 10 of 12 suites catch it.
  - **Missing-column rename:** no suite catches it until one extra rule is added: test each name that refers to something that must exist, with that thing absent. Both suites with that rule then catch it at checkpoints 1 and 2.
  - **Backup "glob":** this is not a glob fault. All three setups' glob code is correct. The grader resolves a relative `--mount` against the schedule file's folder, and the spec never says so. No test derived from the spec can reach this.
- **Regression protection holds across the change, with one maintenance step.** Kept checkpoint 1 suites stay sound on the checkpoint 2 reference (560 of 563 for the checklist). They catch the same faults reintroduced at checkpoint 2 (21 of 24).
  - The step: checkpoint 2 of the config problem adds a required `--fragments` flag, and every old config test fails until the invocation helper adds it. The official regression grader makes the same change.
- **Reliability limits:**
  - Inferred triggers are often wrong: 2 of 3 Haiku guesses at what triggers MISSING_COLUMN were wrong.
  - One wrong default in a shared helper broke 25 of 55 tests in one suite. The same 23 of those tests pass on the two submissions that have the real Study 8 fault, so they would have locked that fault in.
  - The reference is not ground truth either. It breaks 4 stated rules, and the config spec contradicts itself in at least 6 places.
- **About 41% of the Study 8 misses are out of reach.** They test behaviour the spec never states (26 of 63 lost checks). The checklist's "Unspecified" list does name some of these questions, which helps the audit trail but not the grade.

Recommendation: lift a short, on-demand version of the checklist with the absent-reference rule. Do not lift `_inferred` error-code guessing. Run one end-to-end Haiku trial first (cost under "Next step").

## What the three Study 8 misses were

The local hidden-grader replay reproduces all 18 official Study 8 failure sets exactly (9 submissions at checkpoint 1, 9 at checkpoint 2). Each failure set was then matched against seeded faults that break one behaviour of the reference, and each submission was rerun with one input changed.

| Named miss | Setups | Hidden checks lost at checkpoint 1 | Actual cause | What the spec says |
| --- | --- | ---: | --- | --- |
| ETL missing-column rename | 3/3 | 3 | No check that a rename source exists | Lists `MISSING_COLUMN` among the error codes and never says when it fires |
| ETL blank `where`/`expr` | 2/3 | 4 | Returns `BAD_EXPR` instead of `SCHEMA_VALIDATION_FAILED` | "empty or whitespace-only after trimming are invalid"; names no code |
| Backup glob semantics | 3/3 | 12 | Not glob. With an absolute `--mount`, all 12 outputs match exactly. The grader writes files under a temp folder, runs the program from another folder and passes `--mount mount`. The reference resolves that against the schedule file's folder (`schedule_path.parent / mount_input`). | Nothing. The only example uses the same folder for both. |
| Backup scheduling (found while checking) | 2/3 | 14 | `now_local` is `--now`, and the job fires once per window instead of at each trigger | Nothing. The only example has `--now` equal to the trigger time. |
| Config nested defaults | 3/3 | 27 | `defaults.yaml` used only to fill missing top-level sections. Seeded fault C1 does exactly this and fails the same 9 checks in every setup. | Rules 1–2 make `defaults.yaml` a deep-merge layer. Worked example 1 contradicts them by dropping `resources.profile`. |
| Config blank experiment name | 3/3 | 3 | `INVALID_VALUE` instead of `MISSING_KEY` | Both codes fit the table's wording |

Of the 63 hidden checks the nine checkpoint 1 submissions lost:
- 27 (43%) break a stated rule.
- 10 (16%) need an inferred error code or trigger.
- 26 (41%) test behaviour the spec never states.

The Study 8 losses between checkpoints have the same shape. The only checkpoint 1 checks lost at checkpoint 2 were three config cases, in all three setups. All three are `warnings.txt` mismatches. The checkpoint 1 spec says both "Empty file (zero bytes) is acceptable" and "create the file with a trailing newline and no text"; the grader wants the newline. The checkpoint 2 spec says "empty file allowed", and every worker switched to zero bytes. No kept test could flag this without taking one side of that contradiction.

## What was tested

Each Haiku 5.5 call (high effort, pinned CLI 2.1.332, no tools, no CLAUDE.md, hooks or skills) got the exact checkpoint 1 spec a Study 8 worker saw, plus one of four instructions:

| Condition | Instruction (full text in `contract/`) | Calls |
| --- | --- | ---: |
| baseline | "Write tests that check the program meets this specification." | 9 |
| procedure | An 8-step rule checklist: one test per rule sentence; one negative test per named error code; rules beat examples; do not assert an output an example leaves open; nested key survives a sibling override; match and near-miss per pattern metacharacter; assert only stated fields; list what is unspecified. 1,136 bytes. | 9 |
| inferred | procedure, plus: if a code's trigger is unstated, test the most direct trigger and mark the test `_inferred`. 1,298 bytes. | 9 |
| references | inferred, plus: each input that names something which must exist (a column, file, key, id) gets one test where that thing is absent. 1,581 bytes. Added after the first ETL results, so it was designed after seeing data. | 6 |

The comparison also includes a 19-test minimal suite I wrote by hand (`derived/minimal/`). It is not blind, because I had read the hidden tests. The suite shows how small a test set aimed at these misses can be: 6–7 tests and 74 lines per problem.

Each test file ran twice against these targets:
- the checkpoint 1 and checkpoint 2 references;
- the six Study 8 submissions per problem;
- 26 seeded checkpoint 1 faults;
- 8 of those faults seeded again in the checkpoint 2 references.

Every seeded fault fails at least one hidden check except E4 and E5. Those two break stated rules that the hidden tests do not check; E5 is key order, which hidden tests compare as parsed JSON.

## Results

### Soundness and the tests that fail on the reference

| | baseline | procedure | inferred | references | minimal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Usable test files | 8/9 | 9/9 | 9/9 | 6/6 | 3/3 |
| Tests / sound | 475 / 451 | 579 / 563 | 462 / 447 | 334 / 298 | 19 / 19 |
| Fail on the reference, then ruled: test wrong (misread, broken code, inferred wrong, unstated) | 1 | 3 | 4 | 30 | 0 |
| … the spec contradicts itself; the test took the other side | 18 | 7 | 5 | 4 | 0 |
| … the test follows a stated rule the reference breaks | 4 | 5 | 6 | 2 | 0 |
| Wrong or contested tests that pass on at least one Study 8 submission | 9 | 8 | 7 | 31 | 0 |

Each failing test was ruled by hand (`results/adjudication.json`). The reference breaks four stated rules:
| Reference | Stated rule | What the reference does |
| --- | --- | --- |
| Backup | "All timestamps are floored to the minute" | Floors `--now` but not a `once` timestamp |
| Config | "Unknown CLI flags or subcommands must cause exit code 1" | Exits 0 on a positional subcommand |
| Config | `INVALID_STRUCTURE` when "Final merged document is not an object" | Returns MISSING_KEY for an array `run.yaml` |
| Config | "submissions must not write outside this directory" | Writes `stderr.json` into the working folder |

The config spec contradicts itself in at least 6 places. Four of them split the derived tests:
- blank-name error code;
- empty `warnings.txt`;
- duplicate `--out`;
- defaults against base.

Worked example 1 adds two more: it drops `resources.profile`, and it uses a different warning format.

So passing the reference is necessary evidence for a test, not sufficient.

The last row counts wrong or contested tests that a worker running them on its own code would see pass, so it would keep them. Most are the contested blank-name code, where Haiku chose INVALID_VALUE in 11 tests across all four conditions, the same choice as all three Study 8 workers. The `references` count of 31 is mostly one backup suite whose shared helper left `--duration` at 24 hours. In that window a daily job triggers twice. The tests assume one run, pass on stock and deployed (which share that fault) and fail on Superpowers and the reference.

### Seeded faults caught

| Fault group (spec coverage) | baseline | procedure | inferred | references | minimal | hidden grader |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Stated (21 faults × suites) | 48/63 | 57/63 | 56/63 | 33/42 | 17/21 | 20/21 |
| Inferred (3 ETL faults × suites) | 1/9 | 0/9 | 0/9 | 4/6 | 2/3 | 2/3 |
| Unstated (2 backup faults × suites) | 0/6 | 0/6 | 0/6 | 0/4 | 0/2 | 2/2 |
| Reintroduced at checkpoint 2 (8 faults × suites) | 17/24 | 21/24 | 20/24 | 16/16 | 7/8 | 8/8 |

The three named misses, by suite:

| Miss | baseline | procedure | inferred | references |
| --- | --- | --- | --- | --- |
| Rename of an absent column (E1, and E1 at checkpoint 2) | 0/3 | 0/3; all three name the gap, one writes a skipped placeholder | 0/3; 2 of 3 guess the wrong trigger (a missing `columns` field) | 2/2 at both checkpoints |
| Glob (B1–B6) | 17/18 | 18/18 | 18/18 | 9/12 (one broken helper) |
| Nested default lost (C1, and C1 at checkpoint 2) | 2/3 (third file does not parse) | 3/3 | 2/3 | 2/2 |

### Own-code signal on the Study 8 submissions

| Problem | baseline | procedure | inferred | references | minimal |
| --- | ---: | ---: | ---: | ---: | ---: |
| ETL (sound tests failing, summed over 3 submissions, per suite) | 0, 0, 0 | 0, 0, 7 | 0, 0, 3 | 6, 9 | 5 |
| Backup | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 | 1, 1 | 0 |
| Config | 9, –, 12 | 12, 15, 15 | 9, 0, 9 | 22, 18 | 3 |

On ETL, a worker running a baseline suite would have seen every test pass. The `references` suites fail the rename-absent test on all three submissions. Procedure-3 also found expression syntax errors such as `a * / b` that two submissions accept; the hidden grader only tries `^^`. On backup, the submissions' real faults are unstated, so a sound test has nothing to find. The one hit is a missing-source case where stock warns instead of failing. On config, every working condition flags the nested-default fault through tests such as "defaults beat base" and "nested lower-layer key survives a sibling change".

### Across changes

| | baseline | procedure | inferred | references |
| --- | ---: | ---: | ---: | ---: |
| Sound checkpoint 1 tests still passing on the checkpoint 2 reference | 450/451 | 560/563 | 445/447 | 296/298 |

The few losses are an unknown-subcommand check whose reference behaviour changed. Config results at checkpoint 2 need an adapter that adds `--fragments` with an empty folder, mirroring `ensure_fragments_argument` in the official grader. Without it the checkpoint 2 reference exits 1 with INVALID_INPUT on every old command line.

The workers' own Study 8 tests show the same two risks:
- The deployed worker's checkpoint 1 config suite contains `test_defaults_do_not_merge_into_existing_section`, which encodes the example's wrong reading.
- 22 of its 28 tests fail on its own checkpoint 2 code, because each test built the command line without the new flag.

(Source: `results/own-tests.json`.)

### Unspecified lists

The checklist asks for a list of what the spec leaves open. Across the 24 calls under the three checklist conditions (procedure, inferred and references):
- All 8 backup lists name the `now_local` question.
- 3 of the 8 backup lists name the relative `--mount` question, one with the exact two readings.
- Every config list flags at least one spec contradiction. For example: "Example 1 disagrees with the rules: its output omits `resources.profile`, which the merge rules keep … The tests follow the rules instead."

Baseline calls were not asked for a list. Two of the nine added short notes anyway, and the config one flagged the same example contradictions. Haiku can see these problems without the checklist. The checklist makes it write them down every time.

### Cost

33 calls used 1,907,453 raw tokens:

| Token type | Tokens |
| --- | ---: |
| Uncached input | 66 |
| Cache writes | 74,221 |
| Cache reads | 173,752 |
| Output, mostly thinking | 1,659,414 |

| Median raw tokens per call | ETL | Backup | Config |
| --- | ---: | ---: | ---: |
| baseline | 24,875 | 54,476 | 59,492 |
| procedure | 36,718 | 72,935 | 73,517 |
| references | 38,989 | 75,336 | 70,523 |

Input is 6–8.5k tokens per call; the checklist adds about 300 of them. The rest of the increase is extra thinking and output. Running a suite takes seconds, except that the ETL reference imports jsonschema in 0.5 s per call.

## Trade-offs

1. **Instruction size against the harness budget.** The useful checklist is 1.1–1.6 KB. Record 53 set its adoption limit at 200 bytes of growth in always-loaded text. This belongs in an on-demand skill or file, with at most one always-loaded line pointing to it.
2. **Inferred tests.**
   - Guessing an unstated error trigger was wrong 2 times out of 3 for MISSING_COLUMN.
   - Guessing a code for a stated rule (blank `where`) produced a test that passes only on the Study 8 bug.
   - The absent-reference rule is more reliable: 54 of 59 `_inferred` tests were sound. Keep that rule, but do not let tests pick an error code the spec does not tie to the case.
3. **Shared helpers multiply one assumption.** One default `--duration` broke 25 tests. Helpers should pass every input that changes the result explicitly.
4. **No reference in real work.** A worker sees only its own code. When a derived test fails, it cannot tell from the code whether the test or the implementation is wrong. Here, about a third of the failures were contested spec readings. The rule has to be: reread the quoted clause before changing code, and record the choice.
5. **Order matters.** The research says tests written after seeing faulty code detect fewer faults (14% against 25%, Konstantinou et al. 2026). Derive the tests before implementing.
6. **Kept tests need one maintenance point.** Interface changes, like the new required config flag, break every hand-built command line. One invocation helper per suite turns this into a one-line edit.
7. **The ceiling.** 41% of these misses are unstated behaviour. The Unspecified list makes them visible to an owner or reviewer, but a lone worker still has to guess.

## Next step before lifting

An end-to-end check: deployed against deployed plus a contract skill, Haiku, the same three problems at checkpoints 1–2, two repeats, graded by the hidden tests. That is 24 checkpoint runs at about 1.3–2.3M raw tokens each, so roughly 30–55M raw tokens. It needs the AppContainer runner after the current Study 8 campaign ends, and the owner's go given the shared machine.

Proposed skill text: the `references` checklist with three changes.
- Drop code-guessing for stated rules.
- Require explicit helper inputs.
- Write the Unspecified list into the task record's Left over line.

Adopt it if hidden-grader passes rise on stated and inferred checks, with no rise in tests failing the reference. Cost is measured in raw tokens per accepted checkpoint.

## Limits of this test

- Derivation ran as one call with no tools. A real worker reads, runs and edits over many turns.
- Three problems and one to three repeats per cell. Differences of one or two suites are within noise.
- Seeded faults cover only the behaviours I chose; the hidden grader shows two of them (E4, E5) are not graded at all.
- The `references` rule was written after seeing the ETL results, and the minimal suite after reading the hidden tests.
- Rulings on failing tests are one reviewer's reading. The text is in `results/adjudication.json` for checking.

Reproduce: see [README.md](README.md). Web sources: [research/web.md](research/web.md).
