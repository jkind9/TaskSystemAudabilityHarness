---
id: "20"
title: Compare automatic choices with the fixed default
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p21-routing
files:
  - study/routing.test.cjs
  - study/routing.cjs
  - study/eligibility.cjs
  - study/choice.cjs
  - study/allowance.cjs
  - study/eligibility.test.cjs
  - study/allowance.test.cjs
  - Reports/p21.txt
created: 2026-12-14
---
# Compare automatic choices with the fixed default

## In plain English

A different choice is useful only if it finishes more equally good work within the limits. Replay the same arrivals under each policy. Keep manual control when the evidence is weak.

On three synthetic arrivals the fixed default completed one job, qualified and allowance policies two, and comparable price three. All respected the pin. Invented availability, timing, capability and prices. This nominates a policy for later tests only. Manual stays the default.

## Goal

Compare capability, price and remaining allowance on a fixed product with identical arrivals and disabled dispatch.

Adopt if: A policy must deliver more verified work than the fixed default at equal budget, without quality loss, higher cost per success, limit violations or pin changes. Simulation can only nominate a policy. Manual remains the default.

## Plan

1. Freeze arrivals, role-specific success evidence, deadlines, budgets and an independent set of replay cases. Compare fixed default, qualified alternatives, lowest comparable cost and remaining allowance with identical constraints.
2. Run `node --test study/routing.test.cjs study/eligibility.test.cjs study/allowance.test.cjs`. Test pins, ties, unapproved providers, stale balances, simultaneous reservations, interrupted work and no eligible model.
3. Compare verified completions before deadline, quality, evidence, misses, total cost per success and headroom. Preserve every decision. Require a later independent matched trial and explicit permission before activation.

Estimate: 35 min offline.

## Files

- Reports/p21.txt (+174 -0, 174 lines)
- study/routing.cjs (+27 -0, 27 lines)
- study/routing.test.cjs (+57 -0, 57 lines)

## Checked

- `node --test study/routing.test.cjs study/eligibility.test.cjs study/allowance.test.cjs -> all checks passed with stable input hashes. See Reports/p21.txt for named results.`
- verdict: measured (adopt if: A policy must deliver more verified work than the fixed default at equal budget, without quality loss, higher cost per success, limit violations or pin changes. Simulation can only nominate a policy. Manual remains the default.); result Reports/p21.txt sha256 7b0edfdfd3a5; row in docs/tasks/results.jsonl. Commit Reports/p21.txt with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/routing.test.cjs::same arrivals, deadlines, evidence and 21-unit ceiling, with a late owner pin, study/routing.test.cjs::stale, ineligible, duplicate and interrupted assignments cannot silently switch
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 766 words
- repo structure, begin → now: code files 436 → 438; lines 57,536 → 57,620; median length 88; 90th percentile length 271; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 551 → 555; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

Invented availability, timing, capability and prices. This nominates a policy for later tests only. Manual stays the default.
