---
verdict: adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 154
id: next-steps
title: Change 3: fewer steps
status: done
rank: 4
waits_on: next-evidence
adopt_if: A single item takes 2 board commands, a queue of three takes 4 or fewer, both refusals still work, and the suite passes.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Change 3: fewer steps

## Goal

One task needs begin and finish only, and a queue loses its separate join step. No model.

## Plan

1. On branch next, let begin --from join the queue when the owner has confirmed that this session runs it. Keep the refusal when another session runs it. 2. Do not send a single item to the queue guide. 3. Count board commands and bytes read back with the scripted single item and the scripted queue of three, for fa2be3b and next. 4. Test that an unconfirmed session and a second runner are still refused. Run the suite. Write docs/harness-investigation/next-version/next-steps.md. Revert if it misses.
