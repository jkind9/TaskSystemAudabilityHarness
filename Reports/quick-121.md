# Three-way QUICK and the benchmark viewer

14 December 2026

## In plain English

The viewer can track progress and check one result against another. Its green heading can hide a comparison with missing evidence. Read the individual rows. Watch for the same candidate job appearing twice.

I ran the offline checks and replayed all 12 simulated cases in Chromium. No model answered the task. The simulated scores tell us how the screen works. They give us no ranking of the three products. No billable calls were made.

## What the screen tells us

| Question | Observed in the browser | What to do |
|---|---|---|
| Can we follow the run? | [Monitor](quick-121-monitor.png) refreshed through each start and finish. It showed provider, workload, build, counts, time limits and costs. The active line omitted ordinary versus queue mode and the model ID. | Add mode, exact model and short build ID to the active line. Keep the prompt private. |
| Are the numbers correct? | I opened all eight comparisons. Both job counts, check counts, pair decisions, token totals and time and token differences matched the saved simulation. | Keep the links to each scorecard entry and the usage detail. |
| Can one label summarise a mode? | [Compare](quick-121.png) shows **Eligible** for Codex ordinary. The stock row was eligible. The deployed row was inconclusive after I marked its meter incomplete in a copy. The heading takes the first matching provider and mode in `tools/benchmark-viewer/public/views.js` without checking the reference. | Show separate labels or show **Mixed** when the decisions differ. |
| Are savings fair? | With incomplete usage the token difference disappeared. When I set one candidate job to zero accepted, both affected comparisons withheld tokens and showed hold. Both still displayed two seconds less time. | Label time as raw on unequal work. Give the specific reason for withholding savings. |
| Can we compare all three? | Four groups of three runs become eight pairs. Each of the four candidate cases appears twice. It has no direct stock versus deployed row. The Performance page is limited to FULL. | Put stock, deployed and candidate on one line per provider and mode. Count each case once. Show accepted jobs, checks, defects caught, queue evidence, total tokens, meter completeness, time and cost. Show all three differences only where justified. |

The two screenshots use simulated data. The second deliberately tests two failures. I left all original receipts unchanged. As a separate check I opened the historical QUICK run `quick108a`. Its six pairs covered nine distinct attempts. All nine statuses, token totals and completeness flags matched `docs/benchmark-results-108.json`. Its timeout showed at least 390,562 tokens. That run used candidate `32884d22`. It is evidence about the viewer only.

## Products and offline checks

| Setup | Revision | Native startup | Coding context | Queue context |
|---|---|---|---:|---:|
| Stock | Native clients without the harness | Both passed, zero harness hooks | Outside this check | Outside this check |
| Deployed | `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` | Both passed, four hooks | 104 bytes | 2,034 bytes |
| Candidate | `cfb460260338ab017b4f682684373375433a63a2` | Both passed, four hooks | 104 bytes | 2,069 bytes |

The tracked installed harness matched the deployed tree. The candidate includes the qualified Release 120 changes from `88db08d`. This comparison includes those changes alongside the [four candidate improvements](implementation.md). The scripted queue example emitted 35 more bytes in the candidate's brief. These are text sizes for the measured steps. They do not measure provider tokens.

The old controller first tried to claim work from an unregistered worker session. The candidate refused it. Deployed rejected the new confirmation flag. I updated only the isolated smoke test to register both test workers with their supported commands. Both builds passed validation and both original scenarios within the original limits. The live prompts, scoring rules and product trees are unchanged.

## How to check the results

The separate controller lives at `C:/Users/james/Documents/TaskSystemAudabilityHarness/private/quick121` on `controller/quick121` at `db54974`. The runner resolves `dev` and `candidate` in that repository. The old candidate and its historical results remain in their original checkout.

Run these offline commands there. The browser tests use Playwright Core 1.59.1 through `PLAYWRIGHT_PATH` and its local Chromium installation.

    git rev-parse dev candidate
    node follow-up/unification/matched/compare.cjs quick --stock --dry
    node follow-up/unification/matched/compare.cjs quick --stock
    node --test tools/benchmark-viewer/tests/*.test.cjs
    node tools/benchmark-viewer/tests/browser.cjs
    node tools/benchmark-viewer/tests/quick-three.cjs

All 17 viewer tests passed. The existing browser suite passed. The last command creates fresh simulation data. This run saved its output under `C:/tmp/h6/match-R5I1sN/`. The original complete scorecard is in the simulation root. Its separate viewer copy ends with the two deliberate changes. The test prints both recorded Codex ordinary decisions and the heading so a reviewer can see the discrepancy.

## Live QUICK decision

The proposed run uses one median task per build in ordinary and queue mode on each of `gpt-6-luna` and `claude-haiku-5-5` at high effort. Each case has 200 seconds. The plan allows 54 minutes, stops admitting groups at 55 minutes and ends by 59 minutes. The reservations total $1.68 including $0.48 for Luna. Spending checks occur between calls. An individual call can exceed its estimate. Separate spending approval is pending. Before starting, set the isolated controller's `docs/benchmark-results.json` primary to the new run name. Otherwise the viewer defaults to the older FULL campaign.

Count a candidate result only with all seven checks, all three seeded defects caught, accepted work and required evidence. In queue mode also check the saved plan, pause, release and handover. Compare usage only for equivalent verified work with complete meters. A timeout or missing case remains visible. One case per condition cannot establish a reliable advantage. QUICK fixes the models and has no independent clarity reader. It cannot establish routing quality, reader comprehension or which context the model used.
