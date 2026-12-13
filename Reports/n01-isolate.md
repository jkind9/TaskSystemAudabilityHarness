# Isolation before work

The session ID dates the start to 2026-12-13 22:09:48 UTC. Stop by 2026-12-14 06:09:48 UTC. Reserve the final 20 minutes for handover.

- git rev-parse --show-toplevel and Node realpath agreed on private/candidate-review/private/overnight-119. Branch study/overnight-119. No remotes, active hooks, redirected paths, reparse points or shared files in harness or docs/tasks.
- git rev-parse HEAD HEAD:harness returned c423e6bfdc340fa17f584050b0f4f4b2425f33fe and b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8. The outer dev object gave the same tree. Frozen candidate 054c56c6ed3f71c217e979b32774074eb9b083db has tree 482b6f3748a499780488025ef537c9271d695c80.
- git status --short -uall showed only prepared docs/tasks files. locate() selected docs/tasks despite the historical task_list folder. Queue status had 15 waiting, no runner or claim. Rechecked the exact setup pause after registering the unattended lane and released it once.
- Node v22.23.5 ran node --test --test-timeout=90000 harness/task-system/tests/test_board_context.js on a copy beneath the lab Git directory. All 13 passed in 20.694 s with zero skipped. The unreadable board control refused a claim. No baseline failure in this sample.

For repeat runs set TEMP and TMP to a fresh lab scratch directory, HOME and USERPROFILE to a new empty child and redirect client homes there. Use only local Git. This is an offline smoke test. It says nothing about host delivery.
