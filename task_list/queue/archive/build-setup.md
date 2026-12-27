---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 180
id: build-setup
title: Make the working copy
status: done
rank: 20
waits_on: 
adopt_if: Both versions resolve to the pinned commits. The harness suite passes and the known baseline gaps are accounted for.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Make the working copy

## Goal

Make the working copy

## Plan

1. Follow Working copy in PROJECT_PLAN.md. Apply no patches yet. 2. Check the tools and suite. Compare dev with the unchanged start using --final. 3. Record the expected STOP and all counts. Resolve unexplained differences before editing.
