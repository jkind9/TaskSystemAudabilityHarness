---
id: "26"
title: Release 1B: away notice when every session has stopped
status: done
session: 2de9b7c8-83ae-4779-8174-edc0b2f7f55e
files:
  - harness/task-system/live.js
  - harness/task-system/away.js
  - harness/task-system/away-send.js
  - harness/scripts/hooks/away-stop.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/core/policy.json
  - harness/tools/dispatch.cjs
  - harness/tools/validate.cjs
  - harness/task-system/tests/test_away.js
  - harness/task-system/tests/scenarios/golden/*.txt
  - FINDINGS.md
created: 2026-11-15
---
# Release 1B: away notice when every session has stopped

## Goal

One WhatsApp message and one email when every session has stopped and the owner has been quiet; off by default; no model tokens

## Plan

1. Unknowns checked: Claude 2.1.325 writes status waiting with waitingFor for an open dialog; background commands and Codex detached spawn not checked. 2. test_away.js: the plan's 9 cases with a throwaway home, fixed clock and file channel; see them fail. 3. live.js session reader; away.js on/off/test/status/check; away-send.js WhatsApp, Gmail SMTP through curl, file; away-stop.js Stop hook placed before the stop gate (its give-up return skips later hooks); dispatch logs cwd; session note names a failed send. 4. Scenarios: hook log summary unchanged; none expected to change. 5. Suite, finish, commit, deploy; owner does the one-time setup.

## Files

- FINDINGS.md (+1 -0, 769 lines)
- harness/core/policy.json (+10 -0, 70 lines)
- harness/scripts/hooks/away-stop.js (+20 -0, 20 lines)
- harness/scripts/hooks/lean-session-note.js (+5 -1, 33 lines)
- harness/task-system/away-send.js (+48 -0, 48 lines)
- harness/task-system/away.js (+213 -0, 213 lines)
- harness/task-system/live.js (+33 -0, 33 lines)
- harness/task-system/tests/test_away.js (+131 -0, 131 lines)
- harness/tools/dispatch.cjs (+5 -5, 291 lines)
- harness/tools/validate.cjs (+4 -4, 193 lines)

## Checked

- `node --test task-system/tests/test_away.js -> 9 pass, 3 runs in a row; dispatch Stop with the notice on -> exit 0 in 215 ms, checker logged started then exit; full suite -> 252 tests, 250 pass, 0 fail, 2 skipped; node tools/validate.cjs -> pass, 21 checks (failed before: stale R1.1 pattern)`
- cost: 6 min from begin to finish; Claude tokens 5,296,334 (fresh input 33,957, cache read 5,230,131, output 32,246; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.62 (was 0.77)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 546 words

## Left over

Owner: CallMeBot activation, Gmail app password, away.js on --phone --email, paste the two secrets, away.js test. Not checked: VS Code permission prompt status, background command status, Codex detached spawn; probe P6 not run.
