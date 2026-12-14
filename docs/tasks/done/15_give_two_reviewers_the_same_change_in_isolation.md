---
id: "15"
title: Give two reviewers the same change in isolation
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p16-reviews
files:
  - study/review-packet.cjs
  - study/review-packet.test.cjs
  - study/choice.cjs
created: 2026-12-14
---
# Give two reviewers the same change in isolation

## In plain English

The second reviewer should form an independent view. Give each the same question and files without the other answer. Keep incomplete reviews visible.

Two serial processes saw identical packets. Both work modes rejected incomplete, repeated, changed and leaked reviews. These were scripted replies in separate processes. Matching their hashes cannot prove real model independence.

## Goal

Use separate, serial, read-only simulations of two different reviewers on one task and one named queue stage.

Adopt if: Two distinct simulated identities receive byte-identical inputs. Zero cross-reader information or writes. Every alias, leak, missing reply, changed packet or unavailable proof prevents a complete verdict. No claim of real independence.

## Plan

1. Freeze request, corrections, base, delivery, diff, callers, tests, outputs, limitations and the common question from new-candidate.md. Hash the ordered packet and question. Exclude chat, labels, answer keys and private inputs.
2. Run `node --test study/review-packet.test.cjs`. Compare one scripted review with X then Y in separate copies at equal tools, effort and budget. Seal each reply with identity, scope, missing evidence and cost before combining.
3. Test aliases, leaked replies, changed packets, embedded instructions, a missing reviewer and inaccessible files. Treat reviewed text as data. Deny edits and sending. Save partial replies only if incomplete.

Estimate: 45 min offline.

## Files

- study/review-packet.cjs (+33 -0, 33 lines)
- study/review-packet.test.cjs (+42 -0, 42 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/review-packet.test.cjs -> exit 0`
- verdict: adopted (adopt if: Two distinct simulated identities receive byte-identical inputs. Zero cross-reader information or writes. Every alias, leak, missing reply, changed packet or unavailable proof prevents a complete verdict. No claim of real independence.); result docs/tasks/checks/15.json sha256 fa7eccc621fd; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/15.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.92 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 209 words
- repo structure, begin → now: code files 427 → 429; lines 57,161 → 57,236; median length 89; 90th percentile length 275; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 542 → 544; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

These were scripted replies in separate processes. Matching their hashes cannot prove real model independence.
