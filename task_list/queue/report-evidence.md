---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 257
id: report-evidence
title: Distinguish unfamiliar reports from unsupported claims
status: done
rank: 3
waits_on: practical-runner
adopt_if: Unverified text earns no automatic pass or false factual label. Each credited claim maps to current evidence and the correct action. Missing proof or disagreement stays unresolved. No live credit.
changed_by: 01a2c71b-7604-76a0-9648-eec90aa27a35
---
# Distinguish unfamiliar reports from unsupported claims

## Goal

Can reviewers check unfamiliar prose against evidence without mistaking wording for a factual error?

## Plan

1. Reproduce an accurate paraphrase losing credit. Separate unknown wording from proven errors. 2. Use a blind offline evidence review path for public reports, requiring source references for each claim, missing evidence, limits and action. Keep preference separate. 3. Run node --test tools/redesign/practice/public-runner.test.cjs plus fresh public cases for negation, invented passes, contradictions, unverifiable additions and disagreement. No scored fixtures or benchmark calls.
