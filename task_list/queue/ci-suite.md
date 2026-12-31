---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 261
id: ci-suite
title: Make the smaller build pass its tests on the Windows and macOS runners
status: done
rank: 6.5
waits_on: 
adopt_if: The cause is reproduced on this PC or shown in a CI log. A test for it fails before the fix and passes after. The full suite passes locally. The Harness tests step passes on Ubuntu, Windows and macOS for the pushed commit.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Make the smaller build pass its tests on the Windows and macOS runners

## Goal

Why do the smaller build's own tests fail on the Windows and macOS runners when dev's pass on all three systems?

## Plan

1. GitHub run 52775752655 at 2265e7a failed the Harness tests step on Windows and macOS. Ubuntu passed it. Run 52763699655 at 019c080 failed the same way. Dev 90e0bd3 passed everywhere. 2. Test one explanation first: both runners reach their temp folder by an alias, a short 8.3 name on Windows and a link on macOS. Repeat the suite here with TEMP set to a short name or a junction, and in Linux with TMPDIR set to a link. If that does not fail, compare the other differences between the runner and this PC. 3. Decide whether the build or the test is wrong. Fix one cause at a time in its own copy. 4. Run the suite both ways. Merge, push and read the CI result.
