---
id: gate-setup
title: Check the benchmark set-up
status: queued
rank: 137
waits_on: later-work:adopted, gate-text:adopted
adopt_if: Both builds claim and finish items in the container. All 32 tasks load and answers, private files and network are blocked. The published grades reproduce at 276 of 280. The frozen schedule and hashes are recorded.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Check the benchmark set-up

## Goal

Prove the benchmark still works on this PC for the frozen build.

## Plan

1. Repeat the no-model checks in tools/redesign/gate/README.md for dev and the frozen commit. 2. Print the dry run and record hashes of tools, rules, prompts, inputs and client. 3. Record the caps. The owner approved Haiku and Luna use on 27 December. 4. Use no model.
