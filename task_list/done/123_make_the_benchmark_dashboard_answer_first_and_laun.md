---
id: "123"
title: Make the benchmark dashboard answer first and launch it on dummy data
usage_receipt: 4059e8b0dbc787963d9f7be26f9fad509070050b97285145a50e0ba78c059fe7
status: done
session: 4127cc0d-462d-415f-84ad-471e58150e4f
files:
  - tools/benchmark-viewer/public/overview.js
  - tools/benchmark-viewer/summary.cjs
  - tools/benchmark-viewer/tests/demo.cjs
  - tools/benchmark-viewer/tests/summary.test.cjs
  - tools/benchmark-viewer/serve.cjs
  - tools/benchmark-viewer/snapshot.cjs
  - tools/benchmark-viewer/query.cjs
  - tools/benchmark-viewer/explain.cjs
  - tools/benchmark-viewer/public/app.js
  - tools/benchmark-viewer/public/views.js
  - tools/benchmark-viewer/public/performance.js
  - tools/benchmark-viewer/public/inspect.js
  - tools/benchmark-viewer/public/index.html
  - tools/benchmark-viewer/public/style.css
  - tools/benchmark-viewer/tests/browser.cjs
  - tools/benchmark-viewer/tests/server.test.cjs
  - tools/benchmark-viewer/README.md
  - tools/benchmark-viewer/demo.cjs
  - tools/benchmark-viewer/public/names.js
  - tools/benchmark-viewer/tests/reader.test.cjs
  - docs/benchmark-dashboard.md
  - docs/benchmark-viewer-plan.md
created: 2026-12-21
---
# Make the benchmark dashboard answer first and launch it on dummy data

## Goal

A person or an agent can see the verdict, why, how strong the evidence is and where work is lost without reading every chart

## Plan

1. Review the page and the captured data. 2. One shared summary for page and command line. 3. Overview page first, simpler other pages. 4. Dummy data that shows every state. 5. Test, screenshot, launch.

## Files

- docs/benchmark-dashboard.md (+1 -1, 56 lines)
- docs/benchmark-viewer-plan.md (+2 -2, 313 lines)
- tools/benchmark-viewer/README.md (+36 -24, 107 lines)
- tools/benchmark-viewer/demo.cjs (+85 -0, 85 lines)
- tools/benchmark-viewer/explain.cjs (+2 -1, 162 lines)
- tools/benchmark-viewer/public/app.js (+31 -24, 197 lines)
- tools/benchmark-viewer/public/index.html (+3 -1, 32 lines)
- tools/benchmark-viewer/public/inspect.js (+24 -20, 183 lines)
- tools/benchmark-viewer/public/names.js (+11 -0, 11 lines)
- tools/benchmark-viewer/public/overview.js (+76 -0, 76 lines)
- tools/benchmark-viewer/public/performance.js (+32 -33, 115 lines)
- tools/benchmark-viewer/public/style.css (+38 -16, 159 lines)
- tools/benchmark-viewer/public/views.js (+51 -87, 139 lines)
- tools/benchmark-viewer/query.cjs (+9 -2, 96 lines)
- tools/benchmark-viewer/screens/cases.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/charts.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/compare.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/decision.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/history.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/mobile.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/monitor.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/overview.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/performance.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/playground.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/status.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/timeline.png (+0 -0, 0 lines)
- tools/benchmark-viewer/serve.cjs (+7 -1, 119 lines)
- tools/benchmark-viewer/snapshot.cjs (+6 -4, 126 lines)
- tools/benchmark-viewer/summary.cjs (+119 -0, 119 lines)
- tools/benchmark-viewer/tests/browser.cjs (+31 -19, 137 lines)
- tools/benchmark-viewer/tests/server.test.cjs (+6 -5, 170 lines)
- tools/benchmark-viewer/tests/summary.test.cjs (+42 -0, 42 lines)

## Checked

- `node --test viewer tests -> 22 of 22 pass (extract test needs Windows tar, run from PowerShell); browser.cjs, compat.cjs and rehearse.cjs pass; real run totals match docs/benchmark-dashboard.md`
- cost: 8 min from begin to finish; Claude tokens priced as 754,640 input tokens (input ×1: 28; cache write ×1.25: 0, ×2: 107,242; cache read ×0.1: 3,046,079; output ×5: 47,104); 1 session
- tests the diff adds: tools/benchmark-viewer/tests/summary.test.cjs::chance follows the two-sided sign test and ignores ties, tools/benchmark-viewer/tests/summary.test.cjs::the first missed step prefers a failure over a step never reached, tools/benchmark-viewer/tests/summary.test.cjs::a summary counts only pairs where both builds have a valid result, tools/benchmark-viewer/tests/summary.test.cjs::no summary leaves a locked run, tools/benchmark-viewer/tests/summary.test.cjs::dummy data shows a running case, both outcomes and a readable report
- new duplicate blocks: 0
- complexity share (functions over 10): 0.81 (was 0.81)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 885 words: bold-labels "7 items"
- repo structure, begin → now: code files 521 → 526; lines 69,276 → 69,612; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 884 → 894; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Nothing committed. Runner does not record active versus waiting time, time to first result or tool-call counts, so the dashboard cannot show them. screens/live.png still shows the old page.
