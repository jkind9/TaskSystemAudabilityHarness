---
id: local-router
title: Run small local models through Torashin's router, balancing memory use against speed
status: queued
rank: 191
waits_on: later-work:adopted
adopt_if: On this PC, at one fixed memory limit, tokens per second and correct work are both measured with and without the router. Nothing is installed or downloaded before the owner names the router and agrees.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Run small local models through Torashin's router, balancing memory use against speed

## Goal

Find out whether Torashin's router makes small local models such as Qwen fast enough to be helpers for the harness.

## Plan

1. The owner's idea on 31 December 2026. Ask the owner for a link to the router and to Basalt or Strata. The local branch torashin-main has no router for local models that a word search finds. 2. Measure speed in tokens per second at several memory limits, with other work running, because this PC is shared. 3. Then try a local model as a helper on one small checked job. Local models may also serve as a harder test if Haiku and Sonnet find every project too easy.
