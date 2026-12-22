---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 134
id: cand-calls
title: Candidate 2: fewer board commands per item
status: done
rank: 6
waits_on: cand-repairs
adopt_if: A queue of three needs at most 7 board calls in rehearsal, output bytes fall by at least 40%, and the full suite passes.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Candidate 2: fewer board commands per item

## Goal

Cut token use at its measured source: 70 of 194 commands in our build's queue runs called the board tool.

## Plan

1. List each board call in the six saved sessions and what it was for. 2. Make one call do the work of several: begin joins the queue when the owner has confirmed the worker and prints the item's brief; finish prints the next ready item. Keep every existing refusal and hold. 3. Shorten command output to what the next step needs. 4. Rehearse a queue of three and count calls and output bytes. Write docs/harness-investigation/overnight-2026-12-23/cand-calls.md.
