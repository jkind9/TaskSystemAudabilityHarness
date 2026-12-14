---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 05
id: p06-matrix
title: Check what each shorter version contributes
status: done
rank: 6
waits_on: p04-logs:result, p05-guide:result
adopt_if: Each retained change passed alone, has a positive incremental byte reduction on equivalent work and loses zero checks, facts or evidence. Ties keep the simpler layout.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Check what each shorter version contributes

## In plain English

A shorter message may force a second lookup. Compare all four combinations and count every lookup. Keep only changes with a benefit of their own.

Each change reduced returned bytes alone and in combination. The same four outcomes survived reversed order and two full failure lookups. The local simulation includes full instructions on each control read. No native token saving has been established.

## Goal

Test interaction between output length and instruction loading after both isolated checks.

## Plan

1. Freeze matched first reads, unchanged repeats, corrections and restarts on the same ordinary and queued cases. Compare full/full, full/short, targeted/full and targeted/short procedures and logs.
2. Run `node --test study/layout.test.cjs study/logs.test.cjs study/guide.test.cjs`. Exchange labels, remove each change in turn and retain individual costs and failures. Exclude unsafe variants from combination.
3. Report bytes by channel, time, lookups, required facts and omissions. Use the simplest qualifying layout or retain the original. Defer token claims to complete meters.

Estimate: 25 min offline.
