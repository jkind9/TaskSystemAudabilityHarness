---
verdict: measured
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
task: 246
id: audit-rehearsal
title: Replay recent decisions from the records alone
status: done
rank: 16
waits_on: board-integrity:adopted,core-parity:adopted,practice-isolation:adopted
adopt_if: Every supported claim resolves to its last checked bytes and reproducible outcome. The reader flags all three faults and credits no unverified result. Hold disputed claims for repair.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Replay recent decisions from the records alone

## Goal

Can a fresh reader distinguish an actual result from an older result, a mock or an unsupported claim?

## Plan

1. Use no benchmark calls. Run node --test tools/redesign/gate/audit.test.cjs. Give an independent reader the repository and records alone for tasks 232, 235, 237, 240 and 243. Check the item IDs first. 2. Match the request, latest decision, ownership, actual worker evidence, permissions, commands and checked bytes to git show and the ledger. Repeat safe checks on disposable copies. Separate missing from wrong proof. 3. Plant a replaced file, missing link and stale index on copies. Check the next permitted action after each. Record gaps before reusing claims. Preserve the later blind replay-audit.

## Owner directions

- 2026-12-30T13:09:28.335Z, owner: "consider if the queue needs updating or improving or adding too before we continue based on [Full evaluation criteria] and [Benchmark plan]". Changed: Queued audit-rehearsal
