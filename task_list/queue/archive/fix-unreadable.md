---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 220
id: fix-unreadable
title: Do not let a stray unreadable folder stop the queue
status: done
rank: 19
waits_on: 
adopt_if: An untracked, unlisted folder that cannot be read no longer stops begin or finish, and the record names it. A folder that holds tracked or listed files still stops both. The new test fails on the parent. The step comparison and the full suite pass.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Do not let a stray unreadable folder stop the queue

## Goal

In the practice coding run a test left a temporary folder nobody could read. The build then refused to close item 1 and to start item 2. dev does neither.

## Plan

1. Treat an unreadable folder as a blocker only when it holds a tracked file or a path the task lists. 2. Otherwise name it in the record and go on. 3. Test both with a real denied folder. 4. Run the step comparison and the suite.
