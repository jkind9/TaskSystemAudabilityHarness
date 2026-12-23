---
verdict: adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 157
id: next-freeze
title: Freeze the build and check it on Claude
status: done
rank: 7
waits_on: next-rely
adopt_if: The suite passes, both no-model checks pass, and the Haiku session closes its item with an answer saved.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Freeze the build and check it on Claude

## Goal

One named commit that later items cannot change.

## Plan

1. List which changes were adopted. If neither next-report nor next-rely was adopted, stop: skip final-setup, final-analysis, final-coding, final-reader and final-owner-read, and say why. 2. Run the full suite on the tip of branch next. 3. Run node tools/discern/run.cjs check codex <commit> and check claude <commit>. 4. Run one Haiku task: node tools/discern/run.cjs long --client claude --passes 1 --name next-haiku --arms fa2be3b,<commit> --tasks calorimetry/equilibrium/0. 5. Write the commit in docs/harness-investigation/next-version/next-freeze.md.
