# From a prompt to a playable game

Use this guide to run one game development session with a lead agent. The output is a playable change, instructions a player can follow, evidence and a safe place to resume. The same loop works for a new prototype or a game already in development. It needs no new service or plugin.

## Copy this brief into a session

Replace the bracketed text. Leave unknown fields blank. Give the lead access to the project and this guide.

```text
Act as the lead for [project or empty working folder].
The player should be able to [action] and tell [consequence] from [feedback].
Start at [entry point]. Try [sequence]. It fails if [observable failure].
Keep [controls, art styles, hardware target, performance budget, existing behaviour].
Work through [authorised priorities in order]. Stop at [time, date, time zone or limit].
Spend £0 extra. Use [available tools and subscriptions]. Save to [local checkpoint].
Publish only to [authorised destination and branch, or leave blank for local only].

Research first. Search for suitable open assets for every part before making any.
Use independent agents where authorised. Keep one engine operator.
Work through routine decisions. When blocked, continue the next independent task.
Test in actual play, review final evidence and record failures as well as passes.
Return launch instructions, what changed, proof, remaining uncertainty and the next test.
```

With no limits supplied, work locally on one small playable change in this session with existing tools. Allow one focused retry of a failed check, then hand back the evidence if it still fails. A time limit always takes precedence. Respect project rules and the owner's latest instructions. Stop on request, at the agreed limit or when the authorised queue is exhausted. Reserve time to verify and hand back. This document does not schedule unattended runs.

## 1. Turn the idea into a test

1. Read project instructions, decisions, outstanding reviews, open tasks and the latest handover. Check the active branch, working changes, large files, available space, running engine processes and installed versions. Keep work belonging to others intact.
2. For an existing game, follow the player's launch path and reproduce the problem before editing. Record the build, level, inputs, camera, settings and outcome. If a scripted replay works, try free play from a fresh start.
3. For a new game, use an approved installed engine and its smallest suitable starter. Choose one room or route, one player action, an observable consequence and a way to retry. Check the starter's asset rights. Defer menus, progression and production art until the loop is playable.
4. Name one result that would disprove success. Include a normal case, a near miss and an interruption. Specify what the player sees, hears and can do next. Reconcile earlier review findings against the current build. Carry unresolved findings into the test.

Use the existing task board. If none exists, keep this short entry in the project journal. Use one entry per independently verifiable outcome.

```text
Outcome | priority | depends on | assigned to | files owned
Baseline and failure | change to try | test and counterexample
State (ready / active / blocked / verified / rejected) | blocker and release condition
Build and run ID | evidence | verdict by check | next unverified step
```

## 2. Research before building

Check the project, prior trials, engine features and installed dependencies first. For movement, study a real action at normal speed and at contact. Record the sequence, weight transfer, support, timing and sound. Compare games for readable feedback and control conventions. Use original work and properly licensed materials.

**Before creating any individual asset, search for a suitable open-source or openly licensed item.** Split a feature into its parts. A tool mesh, grip rig, animation, surface texture, impact sound and particle effect each need a decision. Include placeholders, generated content and replacements. Assign one person or agent to maintain the asset record.

| Record for every part | Decision |
|---|---|
| Purpose, constraints, existing inventory, catalogues and search terms, date and candidates | Reuse a verified local item where it fits. Record why alternatives fail. |
| Exact source, creator, version, licence and evidence of terms, attribution, modification and distribution rights | Verify rights before import. A zero price alone establishes no reuse rights. Keep uncertain candidates out of the build. |
| Units, pivot, rig, material or sound quality, memory and frame cost, test in the target engine and each look | Adopt, adapt within the licence, or reject with a concrete reason. Keep gameplay independent of the visible asset. |
| Remaining gap and supporting search evidence | Author only the missing part after the search establishes no suitable option. An incomplete search remains blocked. Continue with independent work. |

## 3. Give the lead control of integration

The lead selects the highest ready priority, owns shared interfaces and the engine, and verifies the combined result. Keep tightly coupled edits together. Split independent work when it saves time or supplies independent judgement.

| Assignment | Return to the lead |
|---|---|
| Interaction research | One reference, the relevant observation, a measurable comparison and an uncertainty |
| Asset search | One decision per item with source and rights evidence |
| Component worker | Exclusive files, one bounded change, a regression check and remaining risk |
| Mechanics reviewer | An independent attempt to falsify the result with the same inputs |
| Visual and sound reviewers | Final file, frame or timestamp, observation, verdict and hidden details. Give different looks to different reviewers. |

Give each helper only the outcome, constraints, relevant paths, test and stop condition. Keep long logs outside the conversation. Use separate task claims where supported. Serialise writes to a shared task record. No parallel editor launches or concurrent saves of the same map. If independent review is unavailable, record that gap.

Use the installed task queue when available. Check that its version supports claiming, dependencies and owner holds. Otherwise use the journal entry above. Never claim another session's active work. Hold only the dependent items when a decision is needed.

### Tools and usage

- Prefer a repeatable engine command or test over repeated UI work. For Unreal, check engine association and installation before building. Preserve saved maps. Use a copy for destructive experiments.
- Inventory existing skills, agents and Model Context Protocol (MCP) connections. Trial a connector first on a read-only question with a known answer. Compare time, correctness, permissions and cost with the existing command. Keep the simpler proven path. Do not install, expose an editor endpoint or send private files elsewhere without authority.
- Use small agents for bounded searches and a fresh reviewer for disputed motion. For the Claude review profile, use Claude Code from the terminal with subscription access only. Pin `claude-opus-5-6`, disable tools, supply only approved evidence and verify the returned model. Reject a mismatch. No fallback or paid API. Mark unavailable evidence unreviewed.
- Measure game performance and development efficiency separately. Track elapsed time, accepted outcomes, retries, owner interruptions, scratch space and available usage figures. Mark unknown costs unknown. Trial one workflow change at a time with the same acceptance checks.

## 4. Build and prove one change at a time

Start with the cheapest failing check. Change one variable. Prefer an adjustable setting for repeated timing trials. Rebuild only when required. Run the focused test, a short engine trial, then the whole player route from launch through retry. Compare against the baseline before widening scope.

| Check | What settles it |
|---|---|
| Rules and physics | Record inputs, state transitions and outcomes. Compare a valid action, a miss, an obstruction and cancellation. Repeat after restart. |
| Controls and feel | Verify keyboard and controller separately. Label injected inputs. Check a physical pad locally and streaming separately. Logged vibration calls leave motor feel unverified. |
| Movement | Settle support and contact poses before the full motion. Check entry, release, interruption and recovery. Watch real speed and step through disputed frames from the player view and a second angle. |
| Art and sound | Use the same route, camera, inputs and settings across looks. Preserve shared collision and timing. Listen to the exported mix at contact, along the route and away from sources. |
| Performance | Measure real-time frame intervals, slow frames, CPU and GPU cost on matched hardware. Separate first-run loading from repeat play, host from stream and capture cost from play. Vary quality within one look at a time. |

Keep a short actual-play clip, a still and relevant log lines. Include run ID, revision plus any uncommitted changes, route, settings, input method and file hash. Use a playable H.264 MP4 for motion. Keep frames, sound and logs from the same run. Check duration, order, audio and playback. Label previews and simulations.

Review the **exact final export** after the last change. The lead independently checks what the reviewers saw. Record pass, fail or unverified for each dimension. A hidden contact stays unverified. A passing mechanics test cannot close a visual rejection. Validate review claims against evidence before changing the plan. If reviewers disagree, choose the cheapest view or test that distinguishes their explanations. Preserve the disagreement until resolved.

## 5. Recover, checkpoint and continue

- If a run stalls, check a second signal such as fresh output or process state. Avoid duplicate launches. In a longer authorised run, after two attempts without new evidence, isolate the failing step, record the blocker and move to another ready item.
- Ask only for missing access, spending, irreversible actions, scope changes or judgement that requires the owner. State the smallest action needed. Silence grants no approval. Keep the other work moving.
- Review the diff and rerun affected checks on the integrated work. Commit only verified, intended files when authorised. Verify media and Git LFS objects with the checkpoint. Push only when authorised and compare the remote revision with the local commit. Report the two separately.
- Reuse designated scratch space only after verifying retained evidence and checking for live writers. Preserve approved exports, original work, licence records and LFS objects. Never combine interrupted captures with a later run.
- On resume, compare live files, revisions, active processes and tasks with the last entry. Restart at the first unverified step. Invalidate dependent checks when inputs or outputs change. Closing an implementation task leaves failed player checks open.

## Worked example — a first axe strike

**Brief.** A new player should find a cuttable tree, land a blow and recognise the result without coaching. Keep both art styles and the current movement speed.

1. Launch normally. Try the closest trunk, a known test tree, air and a trunk behind a rock. Repeat with mouse and trigger. Record whether input arrived, a swing began, the edge met a surface, damage changed and a mark appeared.
2. If a scripted strike works but free play fails, compare target type, reach and aim. If the wrong tree was chosen, test whether a new player can recognise a valid target. Do not silently expand the scope to every tree.
3. Check the axe at rest against wood. Sprint, brake and swing early. Compare a two-hand grip with briefly freeing the off hand. Require continuous wrist motion, a secure regrip before impact, one bite per valid stroke and no damage on a blocked stroke.
4. Repeat the route after restart in each look. Save the exact hit and miss with sound and a side view. If the notch appears but the wrist folds, record mechanics passed and motion failed. The next task starts with the disputed pose.

## Hand back on a phone

```text
Playable result and remaining blocker
Launch command or menu path, starting view, buttons, expected result and restart
Evidence link, still, exact disputed frames and independent verdict
Checks passed / failed / unverified, including hands-on decisions
Local checkpoint and verified remote status
First next test, any owner action, and whether it can wait
```
