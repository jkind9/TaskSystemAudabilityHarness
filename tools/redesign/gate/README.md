# Compare the redesign with dev

This comparison uses historical dev `c423e6b`. Keep its verdict separate from current development, the installed version and optional routing. See the [evaluation plan](../../../docs/evaluation.md) for tests of actual comprehension, maintenance, handover and orchestration. The [release decision](../../../PROJECT_PLAN.md#decision-rules) requires evidence for every included feature.

Keep dev unless the static checks and evidence audit pass and the judge recommends adoption. Report all three outcomes. Adoption leaves the live system unchanged.

The [numerical limits](rules.json) were set on 23 December 2026. The starting build had already been measured. Task 179 clarified the evidence checks before redesign runs. Leave the limits, cases and retry rules unchanged. DISCERN's own long-run verdict uses different criteria.

## Changes made on 27 December 2026, before any comparison run

The owner delegated the remaining decisions and asked to be judged on accuracy, token use and style. The numerical limits did not change.

| Before | Now | Why |
|---|---|---|
| GPT-6 Luna on the first PC | Claude Haiku 5.5 on this PC | The first PC is not in use. Codex loads the live guide from its normal profile, so clean Luna workers need a separate sign-in by the owner. |
| The owner reads eight hidden pairs | Fresh Haiku and Luna readers do, blind, after passing a test with planted faults | The owner will not read them. The result is a model preference. |
| The owner times paired reports | `style-pilot` measures whether readers answer correctly | Reading time no longer matters. |
| Replay 85 private records | `gate-audit` opens every candidate citation in the new runs | The records are on the first PC. |
| Coding graded with Docker | Use the [isolated WSL grader](../../discern/README.md#coding) for both builds | The practice run established a route without administrator rights. Keep older Docker scores separate. |

Two repairs to the runner came first. Dev was being told to use a flag it refuses, and Git sits in a different folder on this PC. On 27 December all 32 tasks loaded in the container, both builds finished a three-item queue there and 276 of 280 published grades reproduced.

## Check a change

Run from candidate in PowerShell. Use the [two clean copies](../../../PROJECT_PLAN.md#working-copy). Record both full commits, commands, exit codes and outputs. Keep logs private. Include a SHA-256 digest and path for each log in the report. Preserve previous attempts.

```powershell
$build = 'private/redesign-build'
$before = git -C $build rev-parse HEAD^
$after = git -C $build rev-parse HEAD
node tools/redesign/gate/gate.cjs $before $after --repo $build
node tools/redesign/run-harness-tests.cjs $build
```

The comparison extracts both commits. The suite and direct checks use the working tree. Verify it is clean at the reported commit. Run the suite even if the comparison stops. Repeat checks that depend on timing or order three times. Explain skips.

A step must keep every behaviour its parent passed. Counts of functions nested over three levels, copied lines, files over 800 lines, sentences over 25 words and flagged phrases may not rise. The same checks from dev measure both builds. Text cost uses four characters per token. The scenario uses simulated receipts. It tests record handling only.

Run the relevant line at each step. Without an explicit folder the original scripts target old labs. If the branch has advanced, supply a clean detached copy of the exact commit under review.

```powershell
node tools/redesign/5-records/check.cjs $build private/redesign-start
node tools/redesign/2-language/check.cjs --reports private/redesign-start
node --expose-internals tools/redesign/3-code/measure.cjs $build
node tools/redesign/4-long-work/check.cjs $build
node tools/redesign/6-changing-queue/check.cjs $build
node tools/redesign/7-flows/check.cjs $build
```

- The wording script checks sentence order in four historical examples. Check the actual reports separately for omitted evidence, faults, limits or new alarms.
- The ten queues test offers and direct claims. A contradiction marked measured still needs review. The flow test preloads the first ID and retries the complete list. Check a real interrupted load as well.
- For cuts, test upgrades and removal in disposable homes for both clients. Verify settings, hooks and user files before and after. Explain every removed test.

## Freeze before paid runs

```powershell
node tools/redesign/gate/gate.cjs c423e6b $after --repo $build --final
```

Require all 13 behaviours, no regression on the step metrics, at most 60% of dev's text, fewer deeply nested functions and fewer words per sentence. Exit 1 means STOP. Exit 2 means the comparison failed to run. The unchanged start at `1c82b25` should stop with 10 of 13 and 76% of dev's text.

After a final PASS record both commits, the controller revision and any local diff. Hash the rules, runners, graders, task index, prompts and inputs. Record runtime and client versions, model, effort, permissions, machine, schedule, thresholds and exact owner approval. Verify them on resume and before deciding. Changed inputs, exposed answers or unresolved isolation failures invalidate the comparison.

The [benchmark setup](../../discern/README.md) is installed on this PC under `C:\tmp\h6` and `private/discern`. Verify the Study 6 archive ref resolves to `79db5bc4b15c3c12139b5f69bdba1dc56170179e`. If it is missing run `git update-ref refs/archive/2026-11-27/study6-contained-retest origin/archive/study6-contained-retest`. Render the eight coding inputs once with the pinned runner, catalogue and image.

```powershell
git rev-parse refs/archive/2026-11-27/study6-contained-retest
node --test tools/redesign/gate/gate.test.cjs "tools/discern/tests/*.test.cjs"
node tools/discern/run.cjs check
node tools/discern/run.cjs check c423e6b $after
node tools/discern/coding.cjs check c423e6b $after
node tools/discern/run.cjs long --client claude --arms "c423e6b,$after" --passes 2 --dry
```

Stop on a failed check. Require 128 analysis sessions and both coding requests for each problem. Match prompts, model, effort, time, tools and inputs except for the build and its necessary claim instructions. Give each session a fresh project and home. Keep the other build, answers, grades, previous runs and network out of reach. Alternate which build starts first. Distinguish attempted access from successful access.

## Run the comparison

The owner approved Haiku and Luna use on 27 December. The estimate for the analysis is 192 million raw Haiku tokens and about 200 minutes. The cap is 230 million. Running sessions may exceed it slightly. Set the coding cap from the practice runs. Track all attempts, including invalid sessions and partial counts. Stop on a service failure, unknown spend or an exhausted allowance. Preserve failed attempts before an authorised resume. Resume only the same plan under its original name. Never rerun a valid low score.

Run the campaigns separately with at most four workers total. Require 3.5 GiB free before each launch. Use Claude Haiku 5.5 at high effort. Allow 15 minutes per analysis session and 30 per two-part coding session.

```powershell
node tools/discern/run.cjs long --client claude --arms "c423e6b,$after" --passes 2 --cap 230 --name gate-answers
```

### Audit and prepare the reading

```powershell
$analysis = 'private/discern/campaigns/gate-answers'
$page = 'private/gate-reading.md'
node tools/discern/audit.cjs $analysis
node tools/redesign/gate/judge.cjs pack $analysis c423e6b $after $page
```

Reconcile all 128 scheduled IDs with the run, grade, event log, board and scored answer. For both builds count missing records, changed files, untraced numbers, checks after the last change, checks that merely repeat the answer and weak answers closed as good. List exceptions by run ID. The script uses text matches. Verify uncertain claims against original logs.

For each reported commit use the original repository at `<run.folder>/repo`. Resolve the citation with `git rev-parse --verify <commit>:<recorded-path>`. Compare the blob with the ledger and its contents with the saved answer. Account for Git line endings. Record uncited results separately. A wrong candidate link fails the audit. Missing required proof makes it inconclusive. Matching bytes alone cannot establish accuracy.

The page uses the first pass of eight tasks selected by a fixed hash. Each build appears first four times. Give the readers only the page. Withhold scores, keys and build identities. If the text discloses the build, record the breach and leave the reading inconclusive. Never replace a pair. Only the eight Choice lines are filled, as `gate-readers` describes. Preserve the page and key. The judge checks both against the logs.

### Coding and decision

The [practice report](../../../docs/harness-investigation/build/coding-grader.md) estimated 71 million tokens for 16 sessions. The proposed cap is 100 million. Confirm it in `practice-again` and record it in the freeze before running. Stop if the approved cap differs from the command. This budget does not change the score limits.

```powershell
$coding = 'private/discern/coding/campaigns/gate-coding'
node tools/discern/coding.cjs run --name gate-coding --arms "c423e6b,$after" --cap 100 --problems circuit_eval,metric_transform_lang,log_query,cfgpipe,rejector,code_search,l2m,eve_route_planner
node tools/discern/coding.cjs grade gate-coding
node tools/discern/coding.cjs grade gate-coding
node tools/redesign/gate/judge.cjs decide $analysis $coding $page c423e6b $after
```

Retry invalid grades once on the same source. Preserve the first failure in `grade-first.json`. Two six-minute grader timeouts score zero by convention. They cannot identify the cause. A single timeout or other unresolved grading fault is inconclusive. Verify grader health before relying on a timeout. Compare like test suites and keep both attempts.

| Outcome | Rule |
|---|---|
| Analysis | Two matched passes on all 32 practice tasks. Resample paired tasks together. The lower end of the 95% interval for the mean score change must exceed −0.3 out of 3. |
| Tokens | Both passes fully metered for both builds on at least 29 tasks. Ratio at most 0.90 and two-sided sign test at 5% in favour of the redesign. List excluded tasks and total spend separately. |
| Coding | Eight reserved problems. Average the pass rates with equal weight per problem. Allow a drop of at most five percentage points. |
| Code style | Smaller share of functions nested over three levels and no increase in repeated lines per 100 production lines. |
| Reading | Blind model readers prefer the redesign in at least seven of eight pairs. Ties earn neither side a win. |

Report uncertainty. The practice set was used in development. Eight coding problems can expose a large loss but cannot establish equality. Model readers show a model preference. They do not show what the owner would choose. Short sentences and shallow nesting are proxies. Identify any behaviour or evidence the measures missed.
