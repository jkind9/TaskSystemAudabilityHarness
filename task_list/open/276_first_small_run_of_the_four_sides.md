---
id: "276"
title: First small run of the four sides
status: in_progress
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: first-run
files:
  - docs/harness-investigation/build/first-run.md
  - tools/discern/container.cjs
  - tools/discern/container/one-process-tests.cjs
  - tools/discern/tests/container.test.cjs
  - tools/discern/container-check.cjs
  - tools/discern/worker.cjs
  - tools/discern/container/probe.cjs
  - tools/discern/container/probe.ps1
  - tools/discern/tests/team-kit.cjs
  - tools/discern/readers/log.cjs
  - tools/discern/tests/readers.test.cjs
created: 2026-12-31
---
# First small run of the four sides

## Goal

Does the test itself work with real models and what does each job cost?

Adopt if: Every session is accounted for. Helper tokens match the client's total. The message and the cut arrive as designed on all four sides. A hand check of the marks agrees. The overnight size and cap come from measured figures.

## Plan

1. Follow docs/harness-investigation/build/real-use.md section 7. It names no winner. Its projects are not used again. 2. It may use e20cb62 before the freeze, because it tests the test. 3. Fewer sessions than the design: leave the readers out, because they can read the saved folders later. That takes the estimate from 88 to 79 million tokens. 4. The owner opens /usage within 30 minutes before the start. 5. Run dev once on each kind of job and inspect it. Then the rest. 6. Check helper tokens against the client's total, the partway message, the cut, the marking and the closing lines on every side. 7. Decide whether Haiku or Sonnet leads the overnight run. 8. Set the overnight size and cap from what was measured.

## Files

(written by task.js finish)

## Checked

(written by task.js finish)

## Left over

(written by task.js finish)
