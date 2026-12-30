---
id: gate-audit
title: Trace both builds from reports to saved evidence
status: queued
rank: 138.5
waits_on: later-work:adopted, gate-answers:result
adopt_if: The audit accounts for all 128 scheduled runs and the page matches the saved reports. Every candidate citation opens the scored bytes. Record missing evidence separately.
changed_by: 01a2a4bd-c70a-7f72-a2b3-83b368cb4efc
---
# Trace both builds from reports to saved evidence

## Goal

Check every analysis record against its run and prepare the anonymous reading page.

## Plan

1. Verify a committed measured gate-answers result with all 128 matched runs. An inconclusive result or missing evidence holds the comparison. 2. Run the audit and verify the commits as described in tools/redesign/gate/README.md. List missing proof and false successes by build. 3. Only after a passing audit, pack the eight fixed pairs once. Give only the page to gate-readers.
