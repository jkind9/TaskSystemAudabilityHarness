---
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 286
id: relay-test
title: Test long work that passes through many sessions
status: taken
rank: 7
waits_on: 
adopt_if: Plain Claude alone gets 40 to 85% of the pieces right on at least three projects. The hidden tests pass a right answer and fail a wrong one, and a fresh checker agrees.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Test long work that passes through many sessions

## Goal

Find a kind of work on which plain Claude sometimes fails, so that a comparison can tell the sides apart

## Plan

1. Design one project that passes through about six fresh sessions, with vague requests and decisions that change on the way. 2. Extend the runner from two sessions to many, without a model. 3. Measure plain Claude alone. It must get 40 to 85% right. 4. Only then plan the comparison, with its size and cap shown to the owner.

## Owner directions

- 2027-01-01T11:53:18.494Z, owner: "whatever you recommend, progress - i want to see where the candidate scores against the rest". Changed: Rank relay-test at 7 and remove wait owner: choose between long work in many sessions; equal quality judged on cost and records; and a small local model
