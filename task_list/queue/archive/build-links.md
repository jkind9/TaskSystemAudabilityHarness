---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 182
id: build-links
title: Step 1: repair commit links
status: done
rank: 22
waits_on: build-messages
adopt_if: The gate says PASS and the harness tests pass. The evidence tests in the patch pass.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 1: repair commit links

## Goal

Step 1: repair commit links

## Plan

1. Apply 5-receipt.patch. 2. Check that a link still opens the original after the file is replaced and after it is deleted.
