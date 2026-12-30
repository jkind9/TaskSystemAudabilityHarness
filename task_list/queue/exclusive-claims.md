---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 255
id: exclusive-claims
title: Refuse a second claim on a file already claimed
status: done
rank: 2
waits_on: 
adopt_if: All six second claims on the repaired build are refused before a record opens. The six on installed dev still show the fault. The first writer keeps the file. Takeover and release still work. The suite and step comparison pass.
changed_by: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
---
# Refuse a second claim on a file already claimed

## Goal

Can two sessions still be given the same file?

## Plan

1. Reproduce the fault with node tools/redesign/8-conductor/delegation-rehearsal.cjs. First make it find the installed copy from the target of ~/.claude/task-system. It assumes ~/.agents/harness and stops with MODULE_NOT_FOUND on this PC. It then probes installed dev six times and private/redesign-build six times. All 12 second claims were allowed on the other PC. Change the script to expect a refusal from the repaired build. 2. Make begin and files add refuse a path that another session's open task lists. Name the task holding it. Check globs and renamed paths. 3. Keep adopt, release and an explicit owner decision to share working. 4. Test two sessions claiming at once. Repeat three times. 5. Run the suite and the step comparison.
