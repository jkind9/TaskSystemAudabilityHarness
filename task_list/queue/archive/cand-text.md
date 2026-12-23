---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 135
id: cand-text
title: Candidate 3: shorter instructions
status: done
rank: 7
waits_on: cand-calls
adopt_if: Always-loaded text and the queue skill each shrink by at least 30% in bytes, no needed rule is lost, and the full suite passes.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Candidate 3: shorter instructions

## Goal

Send less text with every model call and keep every enforced rule.

## Plan

1. List each rule in AGENTS.md, CLAUDE.md, the queue skill and the plain-language file. Mark it enforced by a tool, needed, or repeated. 2. Remove repeats and text a tool already enforces with a clear message. 3. Move rare cases behind one link. 4. A test checks that each needed rule still appears once. Write docs/harness-investigation/overnight-2026-12-23/cand-text.md with the before and after list.
