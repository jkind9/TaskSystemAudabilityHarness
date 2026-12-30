---
id: gate-answers
title: Compare answers and tokens with dev
status: queued
rank: 138
waits_on: later-work:adopted, gate-setup:adopted
adopt_if: Record the complete comparison as measured even when it misses. Anything short of 32 tasks with two matched passes is inconclusive.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Compare answers and tokens with dev

## Goal

Compare answers and tokens with dev on Claude Haiku 5.5.

## Plan

1. Run the 32 tasks twice per build with the command in tools/redesign/gate/README.md. The estimate is 192 million raw tokens and the cap is 230 million. 2. At a usage limit wait and resume under the same name. Never rerun a valid low score. 3. Do not judge before both passes finish.
