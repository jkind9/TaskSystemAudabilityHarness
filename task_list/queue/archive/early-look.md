---
verdict: measured
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 205
id: early-look
title: Take a cheap first look at real token use
status: done
rank: 17
waits_on: 
adopt_if: All 18 runs are accounted for. The report gives tokens and scores per pair and names the cause of any extra use from the logs. Nine tasks can warn but cannot prove a win.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Take a cheap first look at real token use

## Goal

Find out early whether the candidate really uses fewer tokens than dev, before the comparison that costs 192 million.

## Plan

1. Run: node tools/discern/run.cjs quick --old c423e6b --new b7b0d04 --client claude --cap 35 --name early-look. It is 18 runs, about 28 minutes and 27 million tokens. 2. Compare tokens and scores pair by pair. One earlier pair, smoke-pair, had the candidate at 1.19 times dev's tokens and scoring 1 against 2. 3. If the candidate uses more, read the event logs and find what the extra tokens go on, such as repeated reads, refused commands or longer answers. 4. Queue one general fix at a time for the redesign branch. Never fix a single task's answer.
