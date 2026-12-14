---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 15
id: p16-reviews
title: Give two reviewers the same change in isolation
status: done
rank: 16
waits_on: p15-stage:adopted
adopt_if: Two distinct simulated identities receive byte-identical inputs. Zero cross-reader information or writes. Every alias, leak, missing reply, changed packet or unavailable proof prevents a complete verdict. No claim of real independence.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Give two reviewers the same change in isolation

## In plain English

The second reviewer should form an independent view. Give each the same question and files without the other answer. Keep incomplete reviews visible.

Two serial processes saw identical packets. Both work modes rejected incomplete, repeated, changed and leaked reviews. These were scripted replies in separate processes. Matching their hashes cannot prove real model independence.

## Goal

Use separate, serial, read-only simulations of two different reviewers on one task and one named queue stage.

## Plan

1. Freeze request, corrections, base, delivery, diff, callers, tests, outputs, limitations and the common question from new-candidate.md. Hash the ordered packet and question. Exclude chat, labels, answer keys and private inputs.
2. Run `node --test study/review-packet.test.cjs`. Compare one scripted review with X then Y in separate copies at equal tools, effort and budget. Seal each reply with identity, scope, missing evidence and cost before combining.
3. Test aliases, leaked replies, changed packets, embedded instructions, a missing reviewer and inaccessible files. Treat reviewed text as data. Deny edits and sending. Save partial replies only if incomplete.

Estimate: 45 min offline.
