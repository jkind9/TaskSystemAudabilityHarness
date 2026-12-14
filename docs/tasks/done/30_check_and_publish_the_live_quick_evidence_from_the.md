---
id: "30"
title: Check and publish the live QUICK evidence from the isolated viewer
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
files:
  - Reports/quick-121-live.md
  - Reports/quick-121-live.png
  - Reports/quick-121-compare.png
created: 2026-12-14
---
# Check and publish the live QUICK evidence from the isolated viewer

## In plain English

Compare the three builds on the same job. Say where the evidence runs out.

On Luna ordinary coding, the candidate used 14.1% fewer total tokens than deployed and 23.3% more than stock. The candidate timed out on Haiku queue delivery. Keep it on hold. The live run stopped after four cases. Eight were unattempted. The Haiku queue timeout remains unexplained. Its incomplete usage prevents resuming the same run. Any new spend needs separate approval.

## Goal

Verify live results for stock, deployed and candidate and give the owner a readable comparison.

## Plan

1. Confirm the run used the intended products. 2. Check every available receipt and usage record against the screen. 3. Report delivery, verification, limits and open questions.

## Files

- Reports/quick-121-compare.png (+0 -0, 0 lines)
- Reports/quick-121-live.md (+50 -0, 50 lines)
- Reports/quick-121-live.png (+0 -0, 0 lines)

## Checked

- `node tools/audit-stock-quick.cjs quick121a -> all four usage records matched the raw events. Chromium matched all four results, eight unattempted cases and two comparisons. Both offline finish replays wrote a ledger entry. All seven report links resolve.`
- cost: 18 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0 (no Python or JavaScript files touched)
- prose patterns: 4 in 894 words: same-opening "the", same-opening "the", same-opening "the", same-opening "the"
- repo structure, begin → now: code files 447; lines 58,430; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,803; internal imports 575; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 32 files)

## Left over

The live run stopped after four cases. Eight were unattempted. The Haiku queue timeout remains unexplained. Its incomplete usage prevents resuming the same run. Any new spend needs separate approval.
