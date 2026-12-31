---
id: "282"
title: Run outside projects in the benchmark and apply the verdict rule
usage_receipt: 2e3ba70929b1ebf338c15895c297e1fce65bbc81028b9f44dc58887eeefcbe3f
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
files:
  - tools/discern/team.cjs
  - tools/discern/outside.cjs
  - tools/discern/verdict.cjs
  - tools/discern/quiz-read.cjs
  - tools/discern/readers/run.cjs
  - tools/discern/readers/saved.cjs
  - tools/discern/readers/trace.cjs
  - tools/discern/readers/settle.cjs
  - tools/discern/readers/code.cjs
  - tools/discern/readers/report.cjs
  - tools/discern/tests/outside.test.cjs
  - tools/discern/tests/outside-kit.cjs
  - tools/discern/tests/verdict.test.cjs
  - tools/discern/README.md
created: 2026-12-31
---
# Run outside projects in the benchmark and apply the verdict rule

## Goal

The benchmark runs, marks and reads projects from a private folder, and a script applies the written rule

## Plan

1. Look up jobs in --from, save the folder in the campaign. 2. Readers and quiz take the job's own fields. 3. --some leaves out rows. 4. verdict.cjs applies section 4. 5. Tests, then the suite once.

## Files

- tools/discern/README.md (+10 -0, 199 lines)
- tools/discern/outside.cjs (+73 -0, 73 lines)
- tools/discern/quiz-read.cjs (+7 -6, 42 lines)
- tools/discern/readers/code.cjs (+4 -3, 91 lines)
- tools/discern/readers/report.cjs (+5 -2, 130 lines)
- tools/discern/readers/run.cjs (+14 -9, 90 lines)
- tools/discern/readers/saved.cjs (+4 -4, 109 lines)
- tools/discern/readers/settle.cjs (+4 -3, 91 lines)
- tools/discern/readers/trace.cjs (+9 -5, 131 lines)
- tools/discern/team.cjs (+19 -13, 251 lines)
- tools/discern/tests/outside-kit.cjs (+32 -0, 32 lines)
- tools/discern/tests/outside.test.cjs (+126 -0, 126 lines)
- tools/discern/tests/verdict.test.cjs (+126 -0, 126 lines)
- tools/discern/verdict.cjs (+122 -0, 122 lines)

## Checked

- `node --test limits.test.cjs verdict.test.cjs -> 14 pass, 0 fail; outside.test.cjs -> 6 pass, 0 fail; suite part 3 -> 171 pass, 0 fail; suite part 2 -> 91 pass, 1 fail (limits, settle.cjs read a session without a job; repaired and passing now); readers, readers-stock, readers-pairs, quiz, team-parts, team-repairs, team-settle -> 104 pass, 0 fail`
- cost: 10 min from begin to finish; Claude tokens priced as 719,122 input tokens (input ×1: 34; cache write ×1.25: 95,421, ×2: 0; cache read ×0.1: 3,753,915; output ×5: 44,884); 1 session
- tests the diff adds: tools/discern/tests/outside.test.cjs::a project's own words become its row, with the sizes of its kind or those that were asked for, tools/discern/tests/outside.test.cjs::the built-in jobs take none of the new sizes, and their saved plan has no new word, tools/discern/tests/outside.test.cjs::one side can be left out of some projects, project by project, and nobody goes first more often for it, tools/discern/tests/outside.test.cjs::a team campaign is run, marked and read, and finds its folder again by itself, tools/discern/tests/outside.test.cjs::a handover campaign is cut after its early piece, reopened, marked, and its quiz is read against its own message, tools/discern/tests/outside.test.cjs::an answer about the owner's change is right, incomplete or wrong, and three different replies say nothing, tools/discern/tests/verdict.test.cjs::the range is the paired t range, 99% after night one and 95% after both, tools/discern/tests/verdict.test.cjs::the same results can settle with the 95% range and not with the 99% range, and 6 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.57 (was 0.56)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 246 words
- repo structure, begin → now: code files 434 → 439; lines 51,186 → 51,698; median length 89; 90th percentile length 238; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,008; internal imports 741 → 757; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- also changed, not this task's: 3 files (not judged)

## Left over

The full suite must run once: it was stopped for low memory. Not run after the change: handover, jobs, team-faults, team-readers, container, reader and author tests. The container checks are for the lead. No outside project has run in a container.
