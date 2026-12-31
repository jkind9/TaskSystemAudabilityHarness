---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 275
id: handover-test
title: Build the test of interrupted work and handover
status: done
rank: 6.95
waits_on: bench-repair:adopted,team-test:adopted
adopt_if: With simulated sessions the same cut and the same message reach all three sides. A right handover scores above a vague one and a wrong one scores lowest. A side with no notes can still score. A fresh checker finds no advantage given to one side.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Build the test of interrupted work and handover

## Goal

Does a fresh session pick up half-finished work better with our harness than without one?

## Plan

0. Follow docs/harness-investigation/build/real-use.md. It replaces what differs below. This item adds the cut, the fresh session, the resumed session and the handover jobs to the runner from team-test. The quiz is shown and never decides. 1. The design is in docs/harness-investigation/build/fair-benchmark.md under the overnight run. Each side gets the same coding job with two items. The first session is cut off without warning at the same point of progress. A fresh session gets the same folder and the same message, and must finish and then answer six factual questions. 2. Build the runner in a small new module in tools/discern. Reuse the metering, budget and receipts. No new spending path. 3. Mark five answers by script against the first session's log. Mark the sixth by hand without knowing the side. Right earns 1, not known 0, wrong loses 1. 4. Stock may leave any notes it likes. Check that no question can only be answered from our own records, or names our tools. 5. Add a second case if it is cheap: the owner changes direction between the sessions, and the fresh one must follow the new instruction and leave finished work alone. 6. Test the marking with right, vague, wrong and empty handovers. 7. Use practice problems only. Keep the eight reserved problems sealed. 8. A fresh checker tests fairness and marking. No model calls. One real pair needs the owner's yes.
