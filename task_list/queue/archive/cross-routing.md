---
verdict: inconclusive
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 237
id: cross-routing
title: Let Claude Code and Codex each lead and use the other as a helper
status: done
rank: 34
waits_on: codex-lead-bug,route-plan:adopted,grader-proof:adopted
adopt_if: On a throwaway board Claude Code leads and hands one item to Codex, and Codex leads and hands one item to Claude Code. In both, the helper claims before it writes, the lead reruns the check, and the record names the model that really ran and its tokens. When one side is at its usage limit, the lead moves waiting items to the other and nothing is lost.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Let Claude Code and Codex each lead and use the other as a helper

## Goal

Balance usage between the two assistants and send each job to the most suitable model.

## Plan

1. Use what exists first: queue add --model and --lane, next --brief and next --model. 2. Write one short routing table: which kind of job goes to which model on each side, and what to do at a usage limit. 3. Test both directions with Haiku and Luna, which are the only approved helper models. 4. Ask the owner before any other model is used as a helper. 5. Keep it out of the build being compared with dev. Only a supported route may join workflow-build for testing. Record missing capabilities as inconclusive.
