---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 18
id: p19-eligibility
title: Exclude models without proof for the job
status: done
rank: 19
waits_on: p18-value:result, p14-task:adopted
adopt_if: Every eligible set matches the independent key. Zero unqualified, unapproved or mismatched choices. Every rejection has a reason and no eligible choice means a visible hold.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Exclude models without proof for the job

## In plain English

An inexpensive model may lack a tool or a proven ability. Check the job requirements before considering price or spare capacity. Show why each excluded choice cannot take the job.

Eligibility matched the expected sets. A cheaper model below the quality threshold never qualified. Stale evidence, access changes and unknown cost all held. Quality scores and expiry times are invented controls. No actual model is ranked.

## Goal

Build a disabled offline eligibility filter using independent evidence for each role.

## Plan

1. Freeze task and role requirements, independent capability results, quality threshold and approved versions. Apply hard constraints for pins, permissions, data, tools, context, time, review and cost limits.
2. Run `node --test study/eligibility.test.cjs`. Compare manual choices to synthetic options with known strengths. Try absent, stale, self-reported, wrong-role and changed-version records plus a cheaper unqualified model.
3. Log each inclusion and exclusion against the answer key. Treat incomparable prices as unknown. Never change provider solely because allowance remains.

Estimate: 35 min offline.
