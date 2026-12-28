---
id: "27"
title: S8 multi-part system scenario: API, front end and ML model built in parallel
status: done
session: 2de9b7c8-83ae-4779-8174-edc0b2f7f55e
files:
  - harness/task-system/tests/scenarios/run.cjs
  - harness/task-system/tests/scenarios/S8_three_part_system.json
  - harness/task-system/tests/scenarios/fixtures/s8/**
  - harness/task-system/tests/scenarios/golden/S8_three_part_system.txt
  - PLAN.md
  - FINDINGS.md
  - harness/task-system/tests/scenarios/fixtures/s8/api/server_first.py
copy-ok:
  - harness/task-system/tests/scenarios/fixtures/s8/api/server_first.py  # S8 fixture: the API server before the CORS change; server.py is the same file after it
created: 2026-11-15
---
# S8 multi-part system scenario: API, front end and ML model built in parallel

## Goal

A scenario where three sessions build a back-end API, a front end and a small ML model against one contract, ending with an integration check and the three docs; plus probe P7 in the plan

## Plan

1. Fixtures: synthetic flower data, nearest-centroid model, stdlib HTTP API, browser and Node client, acceptance script, three docs. 2. Runner: shell step for commands, no bytecode files. 3. S8 steps: three begins (shared contract warns), ML trains, API serves, UI refused on the API's file, API adds CORS, integration passes, finishes, stop reminder, commit. 4. Record golden master and review it. 5. PLAN.md gains S8 and live probe P7 with its budget. 6. Suite, finish, commit, deploy.

## Files

- FINDINGS.md (+1 -0, 770 lines)
- PLAN.md (+7 -3, 429 lines)
- harness/task-system/tests/scenarios/S8_three_part_system.json (+39 -0, 39 lines)
- harness/task-system/tests/scenarios/fixtures/s8/README.md (+9 -0, 9 lines)
- harness/task-system/tests/scenarios/fixtures/s8/api/server.py (+54 -0, 54 lines)
- harness/task-system/tests/scenarios/fixtures/s8/api/server_first.py (+46 -0, 46 lines)
- harness/task-system/tests/scenarios/fixtures/s8/check_system.py (+37 -0, 37 lines)
- harness/task-system/tests/scenarios/fixtures/s8/contract/predict.json (+11 -0, 11 lines)
- harness/task-system/tests/scenarios/fixtures/s8/docs/api.md (+10 -0, 10 lines)
- harness/task-system/tests/scenarios/fixtures/s8/docs/frontend.md (+7 -0, 7 lines)
- harness/task-system/tests/scenarios/fixtures/s8/docs/model-results.md (+12 -0, 12 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ml/data.csv (+25 -0, 25 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ml/predict.py (+23 -0, 23 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ml/train.py (+29 -0, 29 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ui/check_client.js (+3 -0, 3 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ui/client.js (+20 -0, 20 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ui/index.html (+21 -0, 21 lines)
- harness/task-system/tests/scenarios/golden/S8_three_part_system.txt (+544 -0, 544 lines)
- harness/task-system/tests/scenarios/run.cjs (+4 -2, 158 lines)

## Checked

- `node task-system/tests/scenarios/run.cjs S8 -> 27 steps; check_system.py 5 PASS; UI write to api/server.py refused; each record lists only its own files; test_scenarios.js twice -> 8 of 8 pass; full suite -> 253 tests, 251 pass, 0 fail, 2 skipped`
- cost: 5 min from begin to finish; Claude tokens 5,211,873 (fresh input 38,874, cache read 5,141,143, output 31,856; 1 session)
- new duplicate blocks: 0; allowed copies: 2 (harness/task-system/tests/scenarios/fixtures/s8/api/server_first.py: S8 fixture: the API server before the CORS change; server.py is the same file after it)
- complexity share (functions over 10): 0.52 (was 0.73)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 38 in 2863 words: same-opening "task", same-opening "task", same-opening "task", same-opening "task", same-opening "ml"

## Left over

Probe P7 (three live Claude sessions on S8's starting repository) designed in PLAN.md, not built or run; it needs the owner's word on raising the probe cap to 9M. Co-declared files appear in both records.
