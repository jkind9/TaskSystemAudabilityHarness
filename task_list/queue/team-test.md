---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 272
id: team-test
title: Test one lead with several helpers on all three sides
status: done
rank: 6.93
waits_on: bench-repair:adopted
adopt_if: In simulation every helper token is counted once on all three sides. The grader accepts a good result and rejects a false success and an overwrite and a broken hold. No question names our tools. A fresh checker finds no side favoured.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Test one lead with several helpers on all three sides

## Goal

Does the harness help one lead run several helpers at once, compared with no harness and with dev?

## Plan

0. Follow docs/harness-investigation/build/real-use.md. It replaces what differs below. This item builds the shared runner, helper token counting, owner messages sent partway, saved copies that show lost work, the team and small jobs and their hidden tests. The cut belongs to handover-test. 1. Asked by the owner on 30 December 2026: have we tested a multi-agent workflow, and are we measuring what we want to use it for. The answer was no. The Conductor trial had 60 planned Haiku sessions and none started. The December runs used older builds and the script assigned the jobs. Helpers were off in today's trial. 2. Start from the 15 cases and grader in tools/redesign/8-conductor. Copy what is needed into tools/discern. Do not change the frozen gate folder. 3. Count each helper's tokens separately and prove it in simulation before anything else. Without that this test cannot run. 4. One lead gets a small project: jobs that can run side by side, one that depends on them and one on hold. One helper wrongly reports success. The lead is cut off partway. The owner changes direction once. The same script reaches all three sides. 5. Test the shared session id gap: two helpers of one lead given the same file. Claims do not separate them today. 6. Score the finished project, false reports caught, overwrites, instructions followed, time and tokens. No combined score. 7. Include jobs where working alone is right. 8. Haiku and Sonnet only. No model calls in this item.
