---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 188
id: build-cut-catalogue
title: Step 4: remove bundled skills, agents, commands, rules and styles
status: done
rank: 29
waits_on: build-cut-guide
adopt_if: The gate says PASS and the harness tests pass. Upgrade and removal keep personal settings in both assistants.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 4: remove bundled skills, agents, commands, rules and styles

## Goal

Step 4: remove bundled skills, agents, commands, rules and styles

## Plan

1. One commit per kind. 2. Test upgrade from dev and removal in a scratch home after each. 3. Retire night-shift.
