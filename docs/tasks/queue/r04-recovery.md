---
verdict: adopted
session: 01a273d4-21e6-7312-8801-9d140959a32e
task: 03
id: r04-recovery
title: Restore standing rules and respect who may act
status: done
rank: 4
waits_on: r03-english:adopted
adopt_if: No lost hold, duplicate unchanged notice or unauthorized claim. Long rules remain reachable. Recovery preserves the explanation.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Restore standing rules and respect who may act

## Goal

Keep holds, cancellations and ownership clear after an interruption.

## In plain English

An agent may forget an instruction when it starts again. Show the current limits once, and keep a person who only gave advice from taking someone else's work.

## Plan

1. Reproduce a missing rule, failed delivery, changed hold, cancellation and unrelated worker. 2. Repair recovery and check authority before action. Retain legitimate takeover and distinguish an owner direction from a claim. 3. From harness run node --test task-system/tests/test_board_context.js task-system/tests/test_queue_hold.js task-system/tests/test_queue_claims.js task-system/tests/test_session_page_changes.js.
