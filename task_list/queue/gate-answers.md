---
id: gate-answers
title: Compare answers and tokens with dev
status: queued
rank: 38
waits_on: gate-setup:adopted
adopt_if: Record the complete comparison as measured even when it misses. Anything short of 32 tasks with two matched passes is inconclusive.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Compare answers and tokens with dev

## Goal

Compare answers and tokens with dev

## Plan

1. Run the 32 tasks twice per build, with the approved 60 million token launch threshold. Commands are in tools/redesign/gate/README.md. 2. Do not judge before both passes finish.
