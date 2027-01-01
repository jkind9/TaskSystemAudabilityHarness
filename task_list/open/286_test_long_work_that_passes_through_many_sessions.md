---
id: "286"
title: Test long work that passes through many sessions
status: in_progress
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: relay-test
files:
  - docs/harness-investigation/build/relay-test.md
created: 2027-01-01
---
# Test long work that passes through many sessions

## Goal

Find a kind of work on which plain Claude sometimes fails, so that a comparison can tell the sides apart

Adopt if: Plain Claude alone gets 40 to 85% of the pieces right on at least three projects. The hidden tests pass a right answer and fail a wrong one, and a fresh checker agrees.

## Plan

1. Design one project that passes through about six fresh sessions, with vague requests and decisions that change on the way. 2. Extend the runner from two sessions to many, without a model. 3. Measure plain Claude alone. It must get 40 to 85% right. 4. Only then plan the comparison, with its size and cap shown to the owner.

## Files

(written by task.js finish)

## Checked

(written by task.js finish)

## Left over

(written by task.js finish)
