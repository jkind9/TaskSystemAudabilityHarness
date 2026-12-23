# Benchmark dashboard

Run from the candidate-review root with Node 22 on Windows.

    node tools/benchmark-viewer/serve.cjs --read-only --open

**Read-only** follows the primary benchmark run. Active and future cases show progress only. The server turns off dummy data, trial preparation, review forms and recovery instructions in this mode. Keep the private tab away from workers.

To explore the pages with dummy data, run

    node tools/benchmark-viewer/serve.cjs --open --examples

This opens on invented results from `demo.cjs`, marked with a yellow bar. **Show real results** switches to the recorded runs.

The viewer binds to an available port on 127.0.0.1 and opens a private tab. The tab drops its key after loading, so a copied address or a reload cannot sign in. Start a new viewer for another tab. Use `--campaign coordination112b --port 4173` to pin a run and port. Ctrl+C stops the viewer.

## Pages

A **pair** is the same task given once to the deployed build and once to the candidate.

| Page | Question it answers |
|---|---|
| [Result](screens/overview.png) | Should we adopt the candidate, how sure are we, where do the builds differ and what did it cost? |
| [Pairs](screens/pairs.png) | What happened in each pair? |
| [Past runs](screens/past-runs.png) | What did earlier runs show? Search for any case. |
| [Run status](screens/status.png) | Is the run still moving, and what needs attention? |

[Charts](screens/charts.png) open from Result. The [playground](screens/playground.png) opens from Past runs and is off in read-only mode. Selecting a pair opens its [evidence](screens/evidence.png), with the differences first. All screenshots use dummy data or test fixtures. [Phone view](screens/mobile.png) · [Step by step](screens/timeline.png)

The dummy data holds three runs. Pick one from the menu at the top.

| Run | Shows |
|---|---|
| `demo-finished` | A finished test that meets all five limits |
| `demo-running` | A test in progress, which cannot be decided yet |
| `demo-old-format` | The older style of run, judged on accepted jobs |

## How Result counts

`summary.cjs` makes every number, for the page and for `query.cjs --summary`. Only pairs with a finished, valid result on both builds count. The page says how many were left out.

**New runs** have tasks with a hidden fault, the same tasks with nothing wrong, and ordinary work. `decision.cjs` applies the five limits set in the [review of 21 December](../../docs/harness-investigation/review-2026-12-21.md). The [plan](../../docs/benchmark-viewer-plan.md#the-decision-rule-on-the-page) lists the limits, the headlines and the fields a runner must save. No runner saves this format yet.

- The interval is a 95% Agresti–Min interval for paired yes/no results. It treats pairs as independent, so the real range is a little wider.
- A missing token, false-alarm or breach reading shows as not known. It never counts as met.
- While cases run, the limits say “so far” and the headline stays “Not decided yet”.

**Older runs** show the saved scorer decision and accepted jobs.

- **Chance** is a two-sided sign test on pairs with different accepted counts, one figure for each model.
- **First step missed** is the first failed step in a queue case, or the first step never reached if none failed.
- **Fair comparison** uses only pairs where the scorer allowed a token difference.

**Real use** appears when `docs/field-measures.json` exists. `demo.cjs` writes an example.

## How Charts counts

Each bar averages the pairs within a task, then averages the tasks equally. The ▲ = ▼ counts show how many pairs favour each side. Source lines, total tokens and elapsed time have no better side, because unfinished work also makes them smaller.

**Handover clarity** uses the reader's structured rating where one exists. An older text match once read “5/5 tests” as a rating, so this chart can differ from the saved reader field. The saved scores are unchanged. A dash means the value was not recorded.

The viewer never calls status, resume, grading or audit commands. See [recovery instructions](../../docs/benchmark-recovery.md) for the operator procedure.

## CLI and access

Agents should start with the summary. It is the Result page as Markdown and ends with the commands for the pairs to open first. Add `--json` for structured data. **Copy summary for an agent** on the page gives the same text.

    node tools/benchmark-viewer/query.cjs --summary
    node tools/benchmark-viewer/query.cjs --summary --examples

For single cases and searches

    node tools/benchmark-viewer/query.cjs --campaign primary --attention --json
    node tools/benchmark-viewer/query.cjs --campaign coordination112b --case ordinary75-1-1-claude-ordinary-dev --json
    node tools/benchmark-viewer/query.cjs --versions all --work replication --provider codex --checkpoint 1 --repeat 1 --json
    node tools/benchmark-viewer/query.cjs --versions all --work replication --provider codex --checkpoint 1 --repeat 1 --preset reader-short --json

Use `--examples` for generated cases. Add `--limit 40 --offset 40` for another page. Maximum page size is 200. Other filters include mode, model, arm, status, tree, text and `--field accepted --op lt --value 3`. Presets are reader-short, citations, partial, wording, restart and unmatched. Exit codes are 0 for a successful read, 1 for empty matches and 2 for errors or restricted queries.

Profiles on this machine can share an OS identity. While a matched campaign lock is visible or unreadable, the default viewer and CLI restrict recorded queries and details to progress. A live running row also restricts its campaign. Only the explicit read-only viewer can inspect finished cases during that period. It reads published fields and checks receipt digests on inspection. Raw archives and code diffs that require extraction stay offline. A lock may cover setup. Its absence cannot prove every worker has stopped. The viewer cannot deny same-account access to the underlying checkout. Keep credentials, private exports and the authenticated browser away from workers. Do not run a remote tunnel. A record hash identifies bytes and cannot certify an independent audit.

## Offline evidence and review

After testing ends, extract one verified archive at a time. This example emits JSON to stdout.

    node tools/benchmark-viewer/extract.cjs replication112a replication-1-1-codex-queue-candidate

The command requires Git and tar. It verifies the retained digest and receipt, copies the archive to a fresh temporary folder and reads selected Git objects into a bare store. It never checks out or executes the archived project. It compares the initial commit to HEAD. It records file spans, result hashes, the board at the combine commit, the final board, task records, the last identified worker answer and available finish diagnostics. It limits archives to 128 MB and supports standard loose refs and packed objects. Unsupported layouts fail closed. The viewer does no archive work during refresh.

To inspect a packet, save the JSON as UTF-8 and choose **Code → Load derived analysis** for the same observation. Keep reusable packets under a fresh kept-data folder with their own manifest and SHA-256. Imported packets must identify the same case and original archive. Treat imports as local annotations. Independently verify any annotation before relying on it. Text samples can be clipped and redacted. Pattern density uses the checkout's prose checker on the displayed sample. No text means no language measurement.

Open the review form from What was written or Code. It draws one side, omits the product header and shows the available repository record. Reviewers should avoid prior exposure to build identities. The form cannot erase knowledge from earlier inspection. A separate verifier uses session evidence. Correct earns one, partial earns half, wrong and unrecorded earn zero. A missing mark withholds the total. Record evidence spans, omissions, reviewer and verifier. Export locally. These assessments never enter official scoring.

## Playground

Start in Past runs for existing evidence. Preparing a new task uses a template, blank text or the first recoverable prompt under Source. Redaction, missing settings and different fixtures prevent exact historical replay. Keep secrets out of drafts. Choose fixture, models, mode, seed, repeats, effort, baseline and builds. Preview lists the order, time, reservation in cents and caps. The resolved list covers main, deployed, candidate, local indexed trees and optional stock. Identical trees share one setup. Stock has no native task compliance.

Export a draft, then review the CLI preview and use its digest.

    node tools/benchmark-playground/run.cjs --dry --fixture handover
    node tools/benchmark-playground/run.cjs --dry --draft trial.json
    node tools/benchmark-playground/run.cjs --simulate --draft trial.json --digest <reviewed-sha256>

The CLI stages trusted repository trees into disposable homes. It runs each installer, task commands, the stop hook and a deterministic public test. Queue mode exercises hold, release, claim, measured finish and handover. The simulated provider makes a fixed fixture change. Client labels and role scripts represent a rehearsal. They do not invoke models or measure model quality. Simulated token estimates are illustrative. The CLI checks the schedule before each case, retains attempts and stops on uncertainty, timeout, changed inputs or cap violations. Review the reported path under `kept-data/playground-<id>/`. Each new trial has its own manifest. Open report.json from Playground to compare results.

**Live execution is disabled.** This checkout has no qualified isolation boundary or verified spending meter for arbitrary prompts. Even a matching authorisation digest cannot enable live calls. A future live adapter needs an isolated account, bounded tool access, independently reconciled usage, an explicit approval bound to the exact plan and a separately authorised small trial.

## Maintenance and verification

The runtime uses Node built-ins and repository checks. `catalog.cjs` confines file access. `snapshot.cjs` joins frozen plans by case ID, validates the published generation and caches it for up to 30 seconds between digest checks. `explain.cjs` projects permitted fields and historical variants. `summary.cjs` turns a snapshot into the Result page. `decision.cjs` applies the adoption rule. `demo.cjs` writes the dummy data. `query.cjs` serves CLI and HTTP filters. `serve.cjs` exposes version 1 GET routes under /api/v1 for campaigns, campaigns/{name}/snapshot, campaigns/{name}/cases/{id}?snapshot=... and query. The browser uses semantic HTML and SVG. Asset paths are explicit. `public/plan.js` resolves both browser and CLI drafts. The trial runner lives outside the observer process.

    node --test tools/benchmark-viewer/tests/*.test.cjs
    node tools/benchmark-viewer/tests/compat.cjs
    node tools/benchmark-viewer/tests/browser.cjs
    node tools/benchmark-viewer/tests/rehearse.cjs

The first suite uses temporary data. The second checks retained formats without changing evidence. The browser suite needs Playwright Core 1.59.1 and its Chromium installation. Set PLAYWRIGHT_PATH to the local package directory if it is outside Node resolution. Set CAPTURE to an output directory to save screenshots. The rehearsal needs the local Git trees, tar and Node. Both ordinary and queue modes run in temporary roots. Temporary outputs are retained. No check requires model access.

When a new report format appears, add a fixture for its identities, units and exclusions before extending the adapter. Keep the viewer outside the fingerprinted runner. Unknown or conflicting source data must remain visible. Never infer a passing case from partial observations.
