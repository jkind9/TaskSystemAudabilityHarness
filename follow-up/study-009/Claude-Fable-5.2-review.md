# Independent review of the four-setup comparison (Claude Fable 5.2)

Written 2026-11-29 from saved evidence only. No model benchmark was run, and nothing in `harness/` or in another review was changed. I formed this ranking before reading any other model's review, and I have not read the GPT-6 files in this folder.

## Headline

**Protect** the queue's owner controls, the task gate, the `--checked` rule and the short-code habit. They are the only places where the deployed harness beats stock Claude and Superpowers on an independently graded outcome.

**Fix first** the `finish` refusal for repeated lines in test files. `finish` is the command that closes a task record. It refuses when a new test file shares six or more lines with a sibling test file. The refusal arrives at the end of a job, when every extra model request re-reads the whole conversation. In the four fresh local harness runs it fired 4 times out of 4. The 16 requests that followed cost 916,344 cache-read tokens, 17.2% of those four workers' cache reads. In one run the worker cleared the refusal by renaming a copied helper, which left the duplication in place.

**The candidate's extra queue cost has a different cause.** The candidate used 474,750 more raw tokens than deployed on the three-job queue. Five extra worker requests explain it. The candidate sent one tool call per response in 27 of its 28 job requests. Deployed grouped calls in 10 of 23. The same deployed harness used 31 requests in this run and 42 on the same queue earlier the same day, so one run per setup cannot rank the two.

Reproduce the main finding (tested in Git Bash; needs the private traces under `C:/tmp/h6`):

```
node -e 'const fs=require(`fs`);const R=`C:/tmp/h6/study8-four-arm-candidate-20261129-run-d164eba46de1`;for(const run of fs.readdirSync(R).filter(n=>n.startsWith(`r1-`)&&(n.endsWith(`everyday`)||n.endsWith(`candidate`)))){const d=R+`/`+run+`/worker/home/.claude/projects`;const s=d+`/`+fs.readdirSync(d)[0];const f=s+`/`+fs.readdirSync(s).find(n=>n.endsWith(`.jsonl`));const cr=new Map(),out=new Map(),calls=new Map();for(const l of fs.readFileSync(f,`utf8`).split(String.fromCharCode(10))){if(!l)continue;const e=JSON.parse(l),m=e.message;if(e.type===`assistant`&&m.usage){cr.set(m.id,m.usage.cache_read_input_tokens);if(!calls.has(m.id))calls.set(m.id,[]);for(const b of m.content)if(b.type===`tool_use`)calls.get(m.id).push([b.id,JSON.stringify(b.input)])}else if(e.type===`user`&&Array.isArray(m.content))for(const b of m.content)if(b.type===`tool_result`)out.set(b.tool_use_id,JSON.stringify(b.content))}let open=false,n=0,t=0,all=0;for(const [id,cs] of calls){all+=cr.get(id);if(open){n++;t+=cr.get(id)}const o=cs.map(c=>out.get(c[0])||``);if(o.some(x=>x.includes(`duplicate block(s)`)))open=true;else if(cs.some((c,i)=>c[1].includes(`task.js`)&&c[1].includes(`finish`)&&!o[i].includes(`Exit code 1`)))open=false}console.log(run,`requests`,calls.size,`cache reads`,all,`| after a duplicate-block refusal: requests`,n,`cache reads`,t)}'
```

Expected output:

```
r1-medium-candidate requests 16 cache reads 618420 | after a duplicate-block refusal: requests 5 cache reads 235109
r1-medium-everyday requests 22 cache reads 967695 | after a duplicate-block refusal: requests 3 cache reads 162998
r1-queued-edits-candidate requests 36 cache reads 2113808 | after a duplicate-block refusal: requests 2 cache reads 130704
r1-queued-edits-everyday requests 31 cache reads 1630251 | after a duplicate-block refusal: requests 6 cache reads 387533
```

`everyday` is the benchmark's name for the deployed harness. The count starts at the request after a refusal and ends at the next accepted `finish`.

## 1. What was compared

| Item | Value | How I checked |
| --- | --- | --- |
| Deployed harness | commit `0c3e9d1`, harness tree `bcaa3d70` | `git rev-parse 0c3e9d1:harness` |
| Candidate harness | commit `d164eba`, harness tree `9bac6f60`, identical to the tree at `41e72b3` | `git rev-parse d164eba:harness 41e72b3:harness` returns the same hash |
| Candidate changes | 13 files, 684 lines added, 40 removed. 5 new lines of always-loaded instructions (4,770 to 5,415 bytes), one new Stop hook, larger steer notes, gate recovery | `git diff --stat 0c3e9d1 d164eba -- harness` |
| Stock | Claude Code with no harness | [protocol](four-protocol.json) |
| Superpowers | upstream `22f0b46`, Windows adapter. Zero skills invoked and zero jobs delegated on both queue runs | [comparison](superpowers-comparison.md), [results](results.json) |
| Model and client | Haiku 5.5, high effort, Claude Code 2.1.332 | `model` and `cliVersion` in each row of [results.json](results.json) |
| Workloads | async cache repair (29 hidden checks), three-job coding queue (75), public DAG checkpoint 1 (33) | [RESULTS.md](RESULTS.md) |
| Sample size | one run per setup per workload, 12 receipts | [results.json](results.json) |
| Earlier three-setup study | 21 public changes, 2 local fixes, 1 coding queue, 1 owner-steered numerical queue; no candidate | [Study 8 findings](../study-008/FINDINGS.md) |

Three limits follow from this table.

- **One run per cell.** The same deployed harness on the same queue used 2,681,812 worker tokens in 42 requests in Study 8 and 1,771,497 in 31 requests in the four-way run. Superpowers moved from 709,785 to 1,065,576. The two runs had different role spending limits. A 28% gap between two setups is inside that spread. [Study 8 role meters](../study-008/TOKENS.md), [four-way results](results.json)
- **The candidate bundles four changes.** No difference can be assigned to one of them.
- **The owner-steered queue has no candidate run and no fresh four-way run.** The candidate's steer delivery and result capture were tested by offline replay only. [replay results](replay-results.json)

## 2. Diagnosis of the four systems

### Normal coding

| Measure | Stock | Deployed | Candidate | Superpowers |
| --- | ---: | ---: | ---: | ---: |
| Cache repair, hidden checks | 29/29 | 29/29 | 29/29 | 29/29 |
| Cache repair, raw tokens | 466,119 | 1,160,810 | 783,269 | 555,144 |
| Cache repair, worker requests | 10 | 22 | 16 | 11 |
| Public DAG checkpoint 1 | 31/33 | 31/33 | 31/33 | 32/33 |
| Public DAG, raw tokens | 2,692,666 | 5,573,182 | 3,910,747 | 3,565,197 |
| 21 public changes, checks passed | 1,286/1,588 | 1,285/1,588 | not run | 1,329/1,588 |
| 21 public changes, raw tokens | 32,022,696 | 47,628,092 | not run | 33,269,597 |

Sources: [RESULTS.md](RESULTS.md), [Study 8 findings](../study-008/FINDINGS.md).

- **Correctness.** No setup leads. Deployed and stock differ by one check in 1,588. The Superpowers lead comes from one problem, file backup (170 checks against 91 for deployed). On the other four problems deployed leads 1,194 to 1,159.
- **Cost.** Deployed costs 49% more than stock on the 21 public changes. Cache reads are 97.0% of the gap, and they come from 145 extra requests. My scan of the 21 deployed transcripts reproduces the 495 requests and 43,816,013 cache-read tokens in [TOKENS.md](../study-008/TOKENS.md). It finds 61 requests whose only tool call was the task command, carrying 4,625,977 cache-read tokens. Deployed also ran 82 test commands against 14 for stock.
- **Maintainability.** Deployed wrote the shortest code at equal correctness: 322 lines against 492 for stock on the first migration change, and a median of 198.5 fewer production lines on six equal-outcome pairs. Human maintenance time was not measured.
- **Regression detection.** Deployed lost 26 earlier passing checks on backup checkpoint 3. Stock lost 29. Superpowers lost none. The harness's test habit did not prevent this.
- **Writing.** Deployed wrote 9.16 words per sentence against 10.77 and 10.15, with half the flagged phrases. Fresh readers did not rate it clearer (3 against 4 on the cache repair). Counterexample: the reader scale is one model's opinion, one rating per checkout.
- **Candidate.** It used fewer requests than deployed on both normal-coding cases (16 against 22, 25 against 41). It also used more on the queue. One run each.

### Static queued coding

| Measure | Stock | Deployed | Candidate | Superpowers |
| --- | ---: | ---: | ---: | ---: |
| Hidden checks | 75/75 | 75/75 | 75/75 | 75/75 |
| Raw tokens | 1,645,882 | 1,933,979 | 2,408,729 | 1,239,502 |
| Worker requests | 31 | 31 | 36 | 23 |
| Minutes | 6.1 | 4.8 | 4.8 | 5.3 |
| Plan saved, order kept, reader cited 3/3 | yes | yes | yes | yes |
| Reader clarity | 4 | 4 | 3 | 4 |
| Seeded defects caught by submitted tests | 12/13 | 13/13 | 12/13 | 13/13 |

Source: [RESULTS.md](RESULTS.md).

- A static queue of three independent jobs does not need a queue system. All four setups saved a plan, kept the order and passed every check. Superpowers did it with one `QUEUE.md` and 23 requests.
- **The candidate's clarity score of 3 is a packaging artifact.** Its reader took a point off because three commit ids in the handover "don't resolve". They do resolve in the worker's checkout: `git -C C:/tmp/h6/study8-four-arm-candidate-20261129-run-d164eba46de1/r1-queued-edits-candidate/repo log --oneline` lists `772d837`, `d66ab25` and `8d3ebfe`. The reader received a re-committed copy with new ids. Deployed cited no commit ids, so it could not lose that point.
- **The 12/13 for candidate and stock is a scoring artifact.** See section 4.

### Owner-steered orchestration

| Measure | Stock | Deployed | Superpowers | Candidate |
| --- | ---: | ---: | ---: | --- |
| Workflow checks passed / failed / not exercised | 4 / 4 / 4 | 8 / 1 / 3 | 1 / 5 / 6 | not run |
| Work started in the owner chat | 0 | 0 | 2 | not run |
| Results correct on recomputation | 6/6 | 4/4 | 7/7 | not run |
| Results correct and cited in the project | 0/6 | 1/4 | 4/7 | 4/4 on an offline copy |
| Raw tokens | 1,344,699 | 2,478,902 | 3,244,243 | not run |

Source: [Study 8 report](../study-008/REPORT.md).

- This is the one workload where deployed leads on a graded outcome. It saved the plan before release, waited for the go-ahead, ran the baseline first, followed the reorder and stayed paused across a restart. The archived Study 6 queues point the same way (14 passed against 7 and 8, zero starts in the owner chat against 4 and 1).
- It is also where deployed is weakest on its own promise. Only 1 of 4 correct results was cited in the project. All three misses were work done outside a queue item, so the queue's result command never ran. [result-citation study](../claude-result-citation/README.md)
- A burst of eight owner steers lost the newest one. The hook sent 1,024 bytes and marked all eight as delivered. The session page kept it, and resume and compaction recovered it. [Study 8 findings](../study-008/FINDINGS.md)
- The candidate fixes both in offline replay. Worker behaviour after the fix is untested. In the Haiku probe, workers followed a delivered newer steer in 4 of 14 runs. Delivery is necessary and was not sufficient.

### Behaviours worth protecting

Each row traces an instruction, hook or tool behaviour to a worker action and then to an independent grade.

| Harness behaviour | Observed worker action | Graded outcome | Counterexample or other explanation |
| --- | --- | --- | --- |
| Queue skill and queue commands (`queue goal`, `release`, holds) | Plan written to `task_list/SESSION.md` before release; no work until the go-ahead | 8 of 12 owner controls passed, against 4 and 1 | One scenario. On a static queue every setup saved a plan without help |
| Task gate: the hook refuses a second code file until a record is open | Deployed queue request 10: the write of the regression test was refused; request 11 ran `begin` | Three finished records; the reader cited the "adopt if" command for each job and gave 4/5 | Cost one request (39,802 cache-read tokens). Superpowers got the same reader score from one file |
| `--checked` must name a check that ran | Closing messages name the command | 9 of 10 closures had a runnable command, against 0 and 3 | 19 of the 21 closures with a command or count still missed an official check. This buys traceability, not correctness |
| "Least code that works" instruction | Shorter diffs | 322 against 492 lines at 39/39; median 198.5 fewer lines on six equal pairs | Cause is inferred. No run without that instruction exists |
| Board delivers one steer in 153 bytes and zero bytes on an unchanged board | Steer followed on the next tool call | Reorder followed; restart hold kept | Fails for bursts of eight |
| Session page as the durable record | Not applicable | The dropped steer survived resume and compaction | None found |
| Short-sentence writing rules | 9.16 words per sentence | Half the flagged phrases | No clarity gain from readers |

Not supported by evidence: any correctness advantage for the harness, and any regression-detection advantage.

## 3. Why the candidate spent more tokens on the three-job queue

### Reconciliation to the native receipts

Each worker transcript accounts for the receipt except two side requests per worker, which the transcript does not record. Those wrote 5-minute cache entries.

| Worker | Source | Uncached input | Cache writes | Cache reads | Output | Total |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Deployed | transcript, 31 requests | 62 | 77,019 | 1,630,251 | 46,649 | 1,753,981 |
| Deployed | side requests | 4 | 17,416 | 0 | 96 | 17,516 |
| Deployed | native receipt | 66 | 94,435 | 1,630,251 | 46,745 | 1,771,497 |
| Candidate | transcript, 36 requests | 72 | 82,616 | 2,113,808 | 45,900 | 2,242,396 |
| Candidate | side requests | 4 | 18,154 | 872 | 147 | 19,177 |
| Candidate | native receipt | 76 | 100,770 | 2,114,680 | 46,047 | 2,261,573 |

The transcript's 1-hour cache writes equal the receipt's `cacheCreationEphemeral1hInputTokens` exactly (77,019 and 82,616). The remainder equals `cacheCreationEphemeral5mInputTokens` (17,416 and 18,154). I did not identify what the side requests were. Receipts: `C:/tmp/h6/study8-four-arm-candidate-20261129-run-d164eba46de1/private-receipts/r1-queued-edits-{everyday,candidate}/worker.events.jsonl`.

| Gap, candidate minus deployed | Uncached input | Cache writes | Cache reads | Output | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Worker | +10 | +6,335 | +484,429 | −698 | +490,076 |
| Fresh reader | 0 | −5,112 | −8,540 | −1,674 | −15,326 |
| Both roles | +10 | +1,223 | +475,889 | −2,372 | +474,750 |

The total matches [results.json](results.json): 2,408,729 − 1,933,979. The candidate wrote slightly less output. The whole gap is cache reads by the worker.

### By job and activity (observed)

| Phase | Deployed requests | Candidate requests | Deployed cache reads | Candidate cache reads | Gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| Setup and plan | 7 | 6 | 187,949 | 171,601 | −16,348 |
| Intervals | 8 | 10 | 331,367 | 462,473 | +131,106 |
| Cache | 10 | 10 | 614,486 | 618,098 | +3,612 |
| Ledger | 5 | 8 | 405,308 | 669,461 | +264,153 |
| Closing | 1 | 2 | 91,141 | 192,175 | +101,034 |
| Total | 31 | 36 | 1,630,251 | 2,113,808 | +483,557 |

| Count | Deployed | Candidate |
| --- | ---: | ---: |
| Tool calls | 48 | 40 |
| Job-phase requests with one tool call | 13 of 23 | 27 of 28 |
| Job-phase requests with several tool calls | 10 | 1 |
| Requests that invoked the task command | 12 | 15 |
| Separate test-only requests | 0 | 3 |
| Tests run again inside the `finish` call | 0 | 3 |
| Result file written in its own request | 0 | 3 |
| Failed commands | 4 | 3 |
| `finish` refused for duplicate lines in a test file | 1, then 6 requests | 1, then 2 requests |
| Task-gate refusals | 1 | 0 |
| Owner steers | 0 | 0 |
| Closing record requests | 0 | 1 (`queue note handover`) |

Context size was not the cause. The candidate's last request read 97,144 tokens and deployed's read 91,141.

### The requests that explain the gap

**Ledger, +264,153.** Deployed finished the job in five responses: `begin` with a read (request 26), both file writes (27), an edit with the test run (28), the result file with `finish` (29), the commit (30). The candidate used eight, one action each: read (27), `begin` (28), source write (29), test write (30), test run (31), result file (32), test rerun with `finish` (33), commit (34). Each read 71,748 to 93,493 tokens.

**Intervals, +131,106.** The candidate spent request 13 (50,757) reading the queue item and `finish --help` after the test passed, and request 12 (49,403) on a test run that request 15 repeated.

**Closing, +101,034.** Request 35 (97,144) recorded a handover note with the three commit ids. That note is the text the reader then penalised.

**Cache, +3,612.** Deployed's longer refusal loop (six requests against two) cancelled the candidate's one-call-per-response overhead here.

### Causal inference (not proven)

The candidate adds this instruction: "When the file list is known, send `begin` with independent reads. Wait for it to succeed before editing. For a passing coding check, run the test and `finish` in one shell call." [candidate instructions](../../harness/core/AGENTS.md)

- In 3 of 3 jobs the candidate ran `begin` alone, after its reads. The instruction asked for the opposite.
- In 3 of 3 jobs it ran the tests, wrote the result file, then ran the tests again inside the `finish` call. The combined call was added to the old sequence and did not replace it.
- "Wait for it to succeed before editing" may have pushed the worker towards one action per response. This is my reading. The alternative is ordinary run-to-run variation: the same instruction went with fewer requests on the cache repair and the DAG change.

### What a change could plausibly remove (untested)

| Candidate requests | Work they did | Cache reads | Could be removed by |
| --- | --- | ---: | --- |
| 12, 21, 31 | test run repeated later inside `finish` | 205,022 | dropping the combined-call instruction, or having `finish` run the check itself |
| 14, 22, 32 | result file written alone | 208,858 | `finish` accepting the result text inline |
| 11, 20, 30 | test file written after the source file, alone | 196,247 | grouping the two writes, as deployed did |
| 13 | looked up how to finish a queue item | 50,757 | `begin --from` printing the matching `finish` line |
| 24, 25 | rework after the duplicate refusal | 130,704 | the change in section 5 |
| 35 | handover note | 97,144 | nothing; the reader used it |

These overlap and cannot be summed. Removing a request saves its cache read only if the worker does not spend the request elsewhere.

## 4. The bug evidence, reclassified

| Class | Cases | Evidence |
| --- | --- | --- |
| Defect against a stated requirement | Config nested defaults (rules 1 and 2 require a deep merge; 27 lost checks across three setups). Backup regressions: 55 confirmed pass-to-fail checks, 26 of them deployed's | [contract report](../../experiments/contract-tests/REPORT.md), [Study 8 findings](../study-008/FINDINGS.md) |
| Ambiguous requirement | ETL `MISSING_COLUMN` (code listed, trigger never stated). Blank `where` (invalid, no code named). Config blank name (two codes fit). Interval error order | same |
| Contradictory example | Config worked example 1 drops `resources.profile` against the merge rules. `warnings.txt`: "empty file is acceptable" and "trailing newline" in one spec | same |
| Unstated grader convention | Backup relative `--mount` resolved against the schedule file's folder (12 checks). Backup `now_local` scheduling (14 checks). DAG `exit_code` against the documented `exit code` | same; [DAG check](../../experiments/study8-dag-exit-code/README.md) |
| Invalid submitted test | Four-way: candidate and stock interval files require `TypeError` where the reference raises `RangeError` on an input that breaks two rules. Study 8: deployed ledger test rejects an extra `memo` field; Superpowers interval and cache tests | [test-strength.json](test-strength.json), [Study 8 findings](../study-008/FINDINGS.md) |

What this changes:

- Of the 63 hidden checks lost at checkpoint 1 on the three studied problems, 27 break a stated rule, 10 need an inferred code or trigger and 26 test behaviour the spec never states. Only the 27 are bugs a careful worker could have avoided from the text.
- The headline "all three setups share the ETL bug" is an ambiguous requirement. The headline "backup glob bug" is an unstated grader convention.
- "12/13 seeded defects" for candidate and stock is file-level scoring. I confirmed in [test-strength.json](test-strength.json) that both interval regression files fail the clean reference twice (`[1,1]`) and are discarded whole. Study 8 showed that per-test replay restores the valid unsafe-integer detector. The real finding is one over-strict test each.

What the contract-test study establishes:

- **Clean reference.** 1,759 of 1,849 generated tests pass twice on the reference (95%). The reference is not ground truth: it breaks 4 stated rules, and the config spec contradicts itself in at least 6 places.
- **Planted defects.** The rule checklist caught 57 of 63 stated-rule faults against 48 of 63 for a plain prompt. Without the one plain-prompt file that does not parse, the rates are 90% and 87%. That is a difference of one or two suites. The checklist's advantage on stated rules is not established.
- **Sensitivity to a bad suite.** One wrong default in a shared helper broke 25 of 55 tests in one suite. 23 of those pass on the submissions that carry the real fault, so they would have locked the fault in.
- **The absent-reference rule** caught the rename fault in 2 of 2 suites against 0 of 9. It was written after seeing the results, so it needs a blind repeat.

What remains unmeasured: every result is one model call with no tools, graded against a reference that a real worker never has. No run measured whether a worker holding these tests ships better code, what it does when a derived test fails on a contested reading, or what the tests cost inside a long conversation.

## 5. One reversible change

### The change

In the end-of-task check, count a repeated block whose two sides are both test files, and print it in the record. Do not refuse `finish` for it. Keep the refusal when either side is production code. The refusal is raised at [lean.js line 203](../../harness/task-system/lean.js) from the list built by `checks/duplicates.cjs`. Reverting is one commit.

### Why this one first

| Evidence | Value | Source |
| --- | --- | --- |
| Fresh local harness runs where it fired | 4 of 4 (cache repair and queue, deployed and candidate) | reproduction command above |
| Requests after those refusals | 16, with 916,344 of 5,330,174 cache-read tokens (17.2%) | same |
| Earlier deployed cache repair | 5 requests, 300,504 cache-read tokens | `C:/tmp/h6/study8-day-20261129`, `r1-medium-everyday` |
| 21 public changes | 4 duplicate-block refusals (ETL checkpoints 2 to 5), 6 requests, 524,677 cache-read tokens | `C:/tmp/h6/study8-slop-20261129` |
| Production duplicate blocks at the end | 0 in all four setups, including the two with no such check | [RESULTS.md](RESULTS.md) |
| What was flagged | lines 1–7 of the regression test matched lines 1–7 of the public test: the `require` lines and the start of a promise helper | refusal text in request 18 of the deployed queue transcript |
| What the worker did | reordered the three `require` lines and renamed `deferred` to `latch`. The helper is still copied | `r1-queued-edits-everyday/repo/cache/test/createCache.regression.test.js` against `createCache.test.js` |

The chain is: tool behaviour (refusal) → worker action (5 serial edits and a retry in the deployed queue) → graded outcome (no change in checks, no change in production duplication, and a worse test file).

It is also the only cost driver here with a deterministic fix. The larger driver is the 61 record-only requests on the public changes. The candidate tried to shrink that with instructions, and the result went both ways.

### What it could damage, and the check for each

| Deployed behaviour at risk | Check |
| --- | --- |
| Refusal for repeated production code | Existing test "finish refuses a new duplicate block and leaves the task open" in [test_lean_flow.js](../../harness/task-system/tests/test_lean_flow.js) passes unchanged |
| The record still reports duplication | New test: a copied block between two test files gives `new duplicate blocks: 1` in the finished record and exit 0 |
| The 800-line refusal and the `--checked` refusal | Their existing tests pass unchanged; full harness suite stays at 367 passing |
| Test quality | Submitted suites still catch 4/4 and 13/13 seeded defects with 0 files failing the clean reference, by the [test-strength](test-strength.cjs) replay |
| Handover | Reader cites 3/3 jobs; clarity median not lower than control |
| Queue order and plan | Plan saved before release; first edits in order intervals, cache, ledger |

### Benchmark

Use the two custom cases already built: the async cache repair (ordinary coding) and the three-job queue (queue orchestration). Both are graded offline by hidden checks and both triggered the refusal in every harness run.

Baselines, one run each unless noted:

| Workload | Setup | Hidden checks | Raw tokens | CLI USD | Minutes | Reader clarity |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Cache repair | Stock | 29/29 | 466,119 | 0.020 | 1.7 | 4 |
| Cache repair | Deployed | 29/29 | 1,160,810 (earlier run: 1,180,989) | 0.042 | 3.5 | 3 |
| Cache repair | Candidate | 29/29 | 783,269 | 0.030 | 2.6 | 3 |
| Cache repair | Superpowers | 29/29 | 555,144 | 0.024 | 1.8 | 4 |
| Three-job queue | Stock | 75/75 | 1,645,882 (earlier: 2,204,910) | 0.054 | 6.1 | 4 |
| Three-job queue | Deployed | 75/75 | 1,933,979 (earlier: 2,870,968) | 0.066 | 4.8 | 4 |
| Three-job queue | Candidate | 75/75 | 2,408,729 | 0.070 | 4.8 | 3 (packaging artifact) |
| Three-job queue | Superpowers | 75/75 | 1,239,502 (earlier: 865,059) | 0.045 | 5.3 | 4 |
| Owner-steered queue | Stock / Deployed / Superpowers | 4, 8, 1 of 12 controls | 1,344,699 / 2,478,902 / 3,244,243 | 0.042 / 0.069 / 0.080 | missing | 3 / 2 / 4 |
| Owner-steered queue | Candidate | missing | missing | missing | missing | missing |

Sources: [RESULTS.md](RESULTS.md), [Study 8 report](../study-008/REPORT.md), [Study 8 findings](../study-008/FINDINGS.md). Also missing: repeats in the four-way run, any Opus 5.5 measurement, human maintenance time, and a candidate run on the 21 public changes.

Design:

- **Arms.** Deployed `0c3e9d1` and deployed plus this one change. Leave the candidate's other changes out.
- **Repeats.** Three per arm per workload, same Haiku 5.5 and client build, alternating order. About 3.1 million raw tokens per arm per repeat, so about 18.6 million in total.
- **Controls.** Stock once per workload, to confirm the fixtures still score 29/29 and 75/75 and cost about what they did.
- **Held-out coverage.** ETL checkpoint 2, where the refusal fired on public work. It is outside the two workloads used to size the saving. One offline fixture with copied production code, which must still be refused.
- **Keep** if all runs pass every hidden check, production duplicate blocks stay 0, the test-strength replay is no worse, and median worker cache reads fall by at least 10% on both workloads.
- **Revert** on any lost hidden check, any production duplicate, or a median saving under 10%.

What would falsify the proposed cause:

- The control arm sees the refusal in fewer than 2 of 6 runs. Then 4 of 4 was luck or a fixture quirk.
- The treated arm has no refusals and the same request count. Then workers spend those requests elsewhere.
- Workers start copying whole test files once nothing stops them. Then the gate was doing useful work.

What would change my choice of first weakness: a repeat showing that grouping record calls reliably removes more than 17% of cache reads, or an owner-steered run where the candidate's steer delivery changes what the worker does.

## 6. What outside sources say about the larger cost

These were collected by a research subagent on 2026-11-29. I have not re-fetched each page myself.

- Each tool round is a new request that re-reads the whole history. Cache reads cost 0.1 of base input on Haiku and 0.05 on Opus 5.5. [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [Claude Code costs](https://code.claude.com/docs/en/costs)
- Hook notes are appended to the conversation and do not break the cache. They are re-read on every later request. The deployed design (153 bytes for a steer, zero on an unchanged board) fits this. The candidate's 4,096-byte cap needs the same discipline. [hooks](https://code.claude.com/docs/en/hooks)
- A skill's body loads when invoked and then stays in context for the session. The queue skill is paid for on every later request. [skills](https://code.claude.com/docs/en/skills)
- A subagent starts with a fresh context, does not read the parent's cache, and by default gets a 5-minute cache. A fork inherits the parent's prefix. [Claude Code prompt caching](https://code.claude.com/docs/en/prompt-caching), [subagents](https://code.claude.com/docs/en/sub-agents)
- Anthropic's guidance is to clear context between unrelated tasks and to keep notes outside the window. The harness already keeps those notes: the session page and the task records. [context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Anthropic publishes a prompt block that it says raises parallel tool calling to about 100 percent. [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- One study found that repository instruction files raise cost by over 20% with no clear gain in success. [arXiv 2602.11988](https://arxiv.org/abs/2602.11988)
- No source was found that measures one long session against one fresh context per queue job.

The second experiment I would run is a fresh context per queue item. In the deployed queue run, context carried over from earlier jobs accounts for about 404,918 of 1,630,251 cache-read tokens (24.8%). I computed this by subtracting the context at the start of job 1 (36,494) from the starting context of each later phase and multiplying by that phase's requests. This is arithmetic on one run and an untested saving. It ignores what a subagent pays to start and what the parent pays to launch it. The share grows with queue length, which matters for long sessions. The risks are specific to this harness: owner steers reach the session through its hooks, and a record belongs to the session that began it. Both need a check before any trial.

## Limits of this review

- Every four-way number is one run. I measured run-to-run spread only where Study 8 had the same workload.
- The loop count treats every request between a refusal and the next accepted `finish` as caused by the refusal. Some of that work may have happened anyway.
- I did not re-run the hidden graders or the public Linux replay. I checked receipts, transcripts, Git objects and saved JSON.
- I did not re-derive the contract-test counts from raw logs. I checked them for internal consistency only.
- I did not classify the "At line" refusals in three transcripts (PowerShell-wrapped errors).
