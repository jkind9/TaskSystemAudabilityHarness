---
skipped_because: The frozen comparison with dev replaces the starting build decision.
id: next-decision
title: Decision: adopt, reject or inconclusive
status: skipped
rank: 14
waits_on: next-freeze,final-analysis,final-coding,final-reader,final-owner-read,next-reviewer
adopt_if: 
changed_by: 01a2a92b-341d-7a80-a925-eee8d35020a9
---
# Decision: adopt, reject or inconclusive

## Goal

One page the owner can decide from in two minutes.

## Plan

1. Fill the final-test table in the plan: each goal, its rule, the result, met or missed. 2. Say what was adopted, reverted and skipped, tokens used against 40 million, and what the test cannot show. 3. Give one recommendation. All five goals met: try next in real work on dev. One missed: name it and do not recommend release. Unfinished: inconclusive. 4. Write docs/harness-investigation/next-version/README.md. Update docs/harness-investigation/README.md, docs/benchmark-plan.md and README.md.
