---
id: overnight-benchmark
title: Overnight comparison of stock, dev and candidate
status: queued
rank: 9.5
waits_on: first-run:adopted,clarity-measures:adopted,core-freeze:adopted,owner: approve the size and the decision rule and the token cap
adopt_if: The rule written before the run is applied as written to correct work, tokens and handover. Every session is accounted for.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Overnight comparison of stock, dev and candidate

## Goal

Is the harness worth its cost, and is the candidate better than dev?

## Plan

0. Follow docs/harness-investigation/build/real-use.md. It replaces the analysis tasks and the rule below. The item first-run comes before it and sets its size and cap. The readers must be fixed before any overnight result is read, so clarity-measures comes first too. Do not push the overnight projects or their hidden tests before the run. The repository is public and test sessions may use the internet. 1. Rebalance the first design in docs/harness-investigation/build/fair-benchmark.md. It spends most of its tokens on answer scores. The owner decided on 23 December 2026 not to spend large runs on that. Put interrupted work and handover first. Keep a smaller answer check, only to show the harness does no harm. 2. Size it again from the trial: 0.78 million tokens for a Haiku analysis, 0.42 for Sonnet, 3.13 for a coding session with two changes. Set the cap from the higher earlier figures. 3. Report seven things side by side and never add them into one score: handover and interrupted work, traceability, clear English, clear code, correct work, time and tokens. The owner asked for these on 30 December 2026. clarity-measures says how each is judged. Write the decision rule before any result. It must be able to say the harness is not worth its cost. Say how large a difference the run could see in each. 4. Show the owner the size, the rule and the cap in plain words, and wait for a yes. 5. The owner opens the usage page within 30 minutes before the start. 6. Run one session of each kind alone and inspect it, then the rest. Use the frozen commit. 7. If it is approved, it replaces practice-again and second-look-2, and core-decision takes the new rule. That change needs the owner's yes too.
