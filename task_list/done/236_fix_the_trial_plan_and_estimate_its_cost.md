---
id: "236"
title: Fix the trial plan and estimate its cost
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: trial-plan
files:
  - docs/harness-investigation/build/trial-plan.md
created: 2026-12-30
---
# Fix the trial plan and estimate its cost

## Goal

Fix the measures, run order, limits and price before any model runs, on one page the owner can approve.

Adopt if: The dry run lists every task once per version for both clients and starts no model. All input hashes are recorded. The page states the gain, the cap, the reject rules and what the trial cannot show.

## Plan

1. Read docs/harness-investigation/redesign/conductor-trial.md and study 1. Count verified tasks per million tokens first and per unattended hour second, with failures, retries, waiting and helpers included. 2. Write the reject rules and propose one worthwhile gain with its reason. 3. Match tasks across versions and randomise the order separately for each client. 4. Estimate tokens per client from saved DISCERN usage and propose a cap. Say how tokens stay metered when helpers run. 5. Run node tools/redesign/8-conductor/trial.cjs plan and node tools/redesign/8-conductor/trial.cjs rehearse in a fresh trial directory. Verify the schedule for each client and record hashes of cases, grader, versions and schedule. Name the PC and the client versions it needs. Use no model.

## Files

- docs/harness-investigation/build/trial-plan.md (+59 -0, 59 lines)

## Checked

- `node -e 'const fs=require("node:fs"),assert=require("node:assert/strict");
const page=fs.readFileSync("docs/harness-investigation/build/trial-plan.md","utf8");
const base="./private/conductor-trial/p236-Fnv8zf/";
const {hashPart}=require(base+"tools/redesign/gate/freeze.cjs");
const dir=base+"private/conductor-trial/";
const stamps=Array.from(page.matchAll(/^([a-z0-9./-]+) ([a-f0-9]{64})$/gm));
assert.equal(stamps.length,13);
for(const [,name,digest] of stamps)assert.equal(hashPart((name.startsWith("tools/")?base:dir)+name),digest);
const order=require(dir+"order.json");
const {slots}=require(base+"tools/redesign/8-conductor/practice.test.cjs");
assert.deepEqual(order.map(s=>s.id).sort(),slots.map(s=>s.id).sort());
assert.equal(new Set(order.map(s=>s.id)).size,120);
for(const v of require(dir+"versions.json")){
assert.ok(page.includes(v.commit));
for(const client of ["H","L"]){
const cases=order.filter(s=>s.client===client&&s.commit===v.commit.slice(0,7));
assert.equal(new Set(cases.map(s=>s.caseId)).size,15);
}}
console.log("13 hashes and 120 distinct slots matched. Launches held.");' -> exit 0`
- verdict: adopted (adopt if: The dry run lists every task once per version for both clients and starts no model. All input hashes are recorded. The page states the gain, the cap, the reject rules and what the trial cannot show.); result task_list/checks/236.json sha256 1585236ce27d; row in task_list/results.jsonl. Commit task_list/checks/236.json with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 1041 words: bold-labels "3 items"
- repo structure, begin → now: code files 320 → 321; lines 47,888 → 48,192; median length 99 → 100; 90th percentile length 296; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227 → 1,233; internal imports 407 → 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 6 files (not judged)

## Left over

Require launch controls, a contained rehearsal, approved caps, verified helper bills and an isolated client runner. Optional Luna needs a clean sign-in.
