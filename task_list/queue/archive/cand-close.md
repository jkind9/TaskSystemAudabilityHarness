---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 143
id: cand-close
title: Candidate: close coding items without wasted calls
status: done
rank: 14
waits_on: 
adopt_if: The suite passes, no finish is refused over .venv files, checks passed are no more than 5 points below fixed dev, and tokens per item are below the lean build's 1.19 million. Tokens against fixed dev are reported beside it. If it fails, the final run uses b05f3ad.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Candidate: close coding items without wasted calls

## Goal

Repair the two faults the coding screen exposed, then run the same coding problems again. About 12 million tokens and 35 minutes on Luna.

## Plan

1. Branch from the lean build in the clone. 2. File scan leaves out untracked files in Python environments and node_modules. 3. Guide step 5 and finish --help show closing, committing and claiming the next coding item in one command. 4. Regression tests for both, then the whole suite. 5. coding.cjs run --name night-coding-2 --arms 167ecf8,<new build>, then grade. Write docs/harness-investigation/overnight-2026-12-23/cand-close.md.
