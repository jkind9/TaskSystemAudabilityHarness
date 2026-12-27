---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 221
id: trial-versions
title: Prepare the four versions to compare
status: done
rank: 29
waits_on: fix-verdict:adopted
adopt_if: The diff between neighbouring versions shows only the named addition. Each version passes the harness suite. In a throwaway home each claims and finishes one item for both clients. The added reading cost of each version is recorded.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Prepare the four versions to compare

## Goal

Make four copies of private build b7b0d04 that differ by one addition each.

## Plan

1. Copy b7b0d04 to private/conductor-trial. Leave the redesign branch alone. 2. Version 1 is unchanged. Version 2 adds the lead instructions. Version 3 adds selective delegation. Version 4 adds independent acceptance and recovery. Write the text from How the lead works in docs/harness-investigation/redesign/conductor-trial.md. Do not paste the Conductor install block. 3. Use the same text for Claude Code and Codex. 4. Install each version in a throwaway home for both clients. Use no model.
