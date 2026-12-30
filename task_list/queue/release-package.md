---
id: release-package
title: Prepare and verify a minimal release in disposable homes
status: queued
rank: 49
waits_on: release-decision:adopted
adopt_if: Both clients load the right rules once and restore previous settings. The package contains no private inputs, unapproved tools or unsupported claims.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Prepare and verify a minimal release in disposable homes

## Goal

Make the chosen build reproducible and reversible before publication.

## Plan

1. Package the accepted core and optional workflows separately. Update installation, permissions, examples, benchmarks, limitations and rollback docs. 2. Run node tools/validate.cjs from the staged harness in clean homes for both clients. Test install, blocked edit, upgrade and removal. 3. Scan the public diff and compare settings before and after.
