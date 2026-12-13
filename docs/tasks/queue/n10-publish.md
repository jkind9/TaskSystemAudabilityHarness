---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 09
id: n10-publish
title: Publish the correct board and only owned files
status: done
rank: 10
waits_on: n09-context
adopt_if: No leak, lost peer work, premature release or duplicate result.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Publish the correct board and only owned files

## Goal

Use disposable Git repositories to exercise first publication, peer edits, ignored files, ref races and restart after a lost acknowledgement.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n10-publish. Allow 35 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/publish.test.cjs plus the new regression. Record outcome and limits.
