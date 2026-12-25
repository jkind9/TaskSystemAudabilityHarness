---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 185
id: build-warnings
title: Step 3: warn about size and nesting
status: done
rank: 27
waits_on: build-scan
adopt_if: The gate says PASS and the harness tests pass. A file over 800 lines and a function nested four deep each give one warning. Four early returns give none.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 3: warn about size and nesting

## Goal

Step 3: warn about size and nesting

## Plan

1. Turn the 800-line block into a warning. 2. Replace the complexity percentage with a warning above three nested decisions or loops. 3. Leave the copied-code block as it is: the owner has not decided that.
