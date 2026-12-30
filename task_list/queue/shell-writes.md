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

1. A comparison given to the lead on 30 December 2026 says that on the same 27 commands candidate got 12 right and Torashin's fork 21. That count is not checked here. Repeat it first, on the frozen build, dev 90e0bd3 and local branch torashin-main at 2b68399. 2. Reported for candidate: cd, pushd or Set-Location followed by a write checks the wrong file. sed -i, bash -c, powershell -Command, New-Item, WriteAllText and Set-Content -Value are missed. Text in a heredoc gives a false alarm. Both builds miss rm, git mv, git checkout --, perl -pi and python -c. Keep candidate's handling of several paths joined by commas, which the fork misses. 3. Read the fork's commit 7c83510 and harness/tools/shell-writes.cjs for ideas. Do not merge the fork: a trial merge gives 41 conflicts. Write the smallest version that fits this build and name the source commit in the message. 4. Count wrong refusals as carefully as misses. A guard that stops honest work is worse than a stated gap. The guard already mistakes scratch files for repository files, see the note claims-after-freeze. 5. A second step may compare code files before and after a script runs, as the fork does. Take it only if the added cost is acceptable. 6. This changes the build, so it needs a new freeze.
