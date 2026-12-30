---
id: shell-writes
title: See code files that shell commands and scripts write
status: queued
rank: 10.4
waits_on: core-freeze:adopted,team-test:adopted
adopt_if: On the agreed command list it catches more real writes to claimed files than the frozen build and refuses no harmless command that the frozen build allows. The text to read stays within the limit. The suite passes. A fresh checker agrees.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# See code files that shell commands and scripts write

## Goal

Can another session's claimed file still be changed through a shell command?

## Plan

1. A comparison given to the lead on 30 December 2026 says that on the same 27 commands candidate got 12 right and Torashin's fork 21. That count is not checked here. Repeat it first, on the frozen build, dev 90e0bd3 and local branch torashin-main at 2b68399. 2. The known example is cd src then echo into a.js, where candidate checks the wrong path. sed -i is another. 3. Read the fork's commit 7c83510 and harness/tools/shell-writes.cjs for ideas. Do not merge the fork: a trial merge gives 41 conflicts. Write the smallest version that fits this build and name the source commit in the message. 4. Count wrong refusals as carefully as misses. A guard that stops honest work is worse than a stated gap. The guard already mistakes scratch files for repository files, see the note claims-after-freeze. 5. This changes the build, so it needs a new freeze.
