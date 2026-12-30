---
verdict: inconclusive
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 262
id: billing-restart
title: Keep the reader and Conductor stopped after a quota refusal
status: done
rank: 6
waits_on: 
adopt_if: A bare restart starts no jobs after a quota refusal or partial usage. Every attempt is counted once. No model calls.
changed_by: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
---
# Keep the reader and Conductor stopped after a quota refusal

## Goal

Does a restart still forget a stop or a charge?

## Plan

1. Reproduce with node --test tools/discern/tests/cost-rehearsal.test.cjs. 2. Reuse the DISCERN repair from task 250 for the reader and the Conductor. Keep failed attempts and partial usage in the total. 3. Repeat the restart three times with simulated jobs. This does not hold up the practice comparison. It uses the DISCERN controller only.
