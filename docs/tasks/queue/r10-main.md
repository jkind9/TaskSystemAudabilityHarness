---
id: r10-main
title: Merge the reviewed dev release into main
status: queued
rank: 10
waits_on: r09-deploy:adopted, owner: review the full deployed dev to main change and approve the named commits
adopt_if: The verified main and deployed dev harness trees match. The installed checkout still uses dev. No push, candidate creation or live campaign.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Merge the reviewed dev release into main

## Goal

Merge locally after owner review and record the starting point for the new candidate.

## In plain English

The main branch may contain more changes than this repair. Check the whole difference with the owner, merge the approved version and show exactly where later work can start.

## Plan

1. Check approval against the named commits, git log --oneline main..dev and git diff --stat main..dev. 2. Merge the approved deployed dev revision into local main in a clean checkout. Stop on drift or conflict. 3. Verify git rev-parse main:harness dev:harness and run the release checks again. Record Reports/r10.md with the dev base for new-candidate.md.
