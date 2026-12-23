# Candidate review and next-version proposal

23 December 2026 · Review, research and proposal only. No benchmark was started. No live harness file was changed.

> **Now combined into the [plan for the next version](next-version-plan.md).** Use that page for the order of work, the rules and the budget.

## Recommendation

Do not release `fa2be3b` as the next default. Keep its repairs, shorter instructions and shorter queue path. Remove the unsupported requirement for a worker to invent and run a second check before closing. Build and test **`fa2be3b` plus the closing report only** first. It is the only unadopted feature with a large measured gain: the report reader answered 97% of the scored questions, against 7% for lean, at 129 rather than 60 words per report. That figure is narrow, so the next test must include a short unlabelled human reading sample.

The candidate earns its cost for queue work that needs a durable record and a reader-facing closing report. It does not earn its cost over plain Luna for short, self-contained DISCERN analyses: its final run used 16.0M raw tokens against Luna's 8.9M, with 20 versus 19 full marks in 43 matched sessions. The 1.8-times token cost has no demonstrated answer-quality, auditability or clarity benefit in the candidate alone. It has a demonstrated 23% token saving over fixed dev (16.0M versus 20.8M), and repairs a real coding-closure fault.

The proposed first comparison costs an estimate, not a measurement: two queue passes of plain Luna, `167ecf8`, `fa2be3b`, and report-only candidate cannot fit the requested 40M cap using the observed single-session rates. Test the report-only candidate first in a two-arm queue screen against `fa2be3b`, then run the final four-arm comparison only if the screen passes. The table below sets the caps and reject rules before any run.

## What the evidence says

### Claims checked against the supplied evidence

| Claim | What I found | Verdict |
|---|---|---|
| 43 matched single-task sessions; full marks 19 Luna, 16 fixed dev, 20 candidate; 8.9M, 20.8M and 16.0M tokens | `night-final/result.json` has 43 matched rows per completed arm. Its report gives those totals and the candidate-versus-fixed 95% interval of 0 to 21 points. | Correct, incomplete and inconclusive. |
| Weak answers closed as good: fixed dev 9/42, candidate 10/42 | The final report's one-off count says this. The ordinary audit program cannot read single-item runs. | Correct as a manual count; not a repeatable benchmark result yet. |
| Candidate coding: 176/226 checks on 4.0M; fixed dev 152/226 on 5.7M | The repaired coding screen reports this. Fixed dev's `file_backup` run accounts for 26 of the 24-check aggregate gap because one session was weak; the two builds each led on two problems. | Correct; insufficient to claim a code-quality gain. |
| Fuller closing report scored 97% versus lean 7% | The full screen reports it. `reader.cjs` scores only `usable` and one preselected headline number; it asks for a limit but does not mark it. The report template explicitly supplies those fields. | Correct as retrieval from this format; not a general plain-English result or an isolated report-only result. |
| A worker's own check did not reduce wrong closures | Full screen: 17/18 checks were more than JSON validation, while false successes were 8/18 versus lean's 5/18. Final single tasks were 10/42 candidate and 9/42 fixed dev. | Supported. |

### Where the candidate's extra tokens go

The final run does not capture outgoing prompt blocks, so it cannot allocate the 7.1M-token gap from plain Luna exactly. The measured totals show the gap, not a causal split. The best evidence is:

| Source of cost | Evidence | Confidence |
|---|---|---|
| Queue/record work | In the lean screen, candidate used 2.4 board commands per item and 12.2 total commands. Plain Luna used no board commands and 10.8 total. | Measured in queues only. |
| Instructions and command flow | Candidate cut per-session loaded text from 7,205 to 3,926 bytes and the queue guide from 10,504 to 5,253 bytes; scripted board commands fell from 11 to 5. In live queues, lean used 26% fewer tokens than fixed dev. | Directly measured; this explains saving versus fixed dev, not the remaining cost over Luna. |
| Analysis work and model variation | In final single tasks, fixed dev averaged 0.48M tokens per session, candidate 0.37M, Luna 0.20M. The same-build controls changed full marks materially across runs. | Measured total, not attributable to individual instructions. |
| Coding closure fault | Before repair, `.venv` scanning caused refusals in three of four sessions in each build; workers then sought help or could not start the second change. The repair reduced the candidate coding run to 0.50M tokens per item from lean's 1.19M. | A real local cause, tested on the exposed tasks only. |

Do not state that the harness prompt itself costs 7.1M tokens. The data does not show that. It shows that the harness configuration costs 7.1M more across these sessions.

## Candidate review, part by part

`fa2be3b` is fixed dev plus three adopted changes: seven queue repairs, a shorter queue flow, shorter instructions, and two coding-closure repairs. The fuller `a265f6a` additionally has a self-run second check, comparison receipt, closing report and shared helpers; those are not in the candidate.

| Part | Purpose | Measured cost or result | Evidence it helps | Decision |
|---|---|---|---|---|
| `begin`, `files add`, `finish`, `adopt` records | Name the work, declared files, check, limit and session ownership. | Candidate retains the existing task-record cost. No isolated token cost. | Every queue item closed; records preserve final file hash and result row. The final single-task audit is not automated. | Keep, but make the closing report the reader surface. |
| Queue commands: `lane`, `begin --from`, `finish --commit --next` | Join, claim, close, save and continue with fewer model turns. | Scripted queue: 11 to 5 board commands; 6 to 0 Git commands; returned bytes 6,982 to 3,797. Live lean queues: 2.4 board commands per item versus fixed dev 4.4, 26% fewer tokens. | Full suite passed; all six lean workers used `--commit`; most used `--next`. | Keep. This is the clearest token-saving component. |
| Queue repairs | Preserve finished items/questions; parse owner waits; return claimed work; warn on ignored files. | No live token measurement. Seven regression tests and full suite passed. | Fixes observed board failures, including hidden finished work and impossible return. | Keep. These are correctness repairs, not an answer-quality intervention. |
| `finish --commit` | Commit declared work and board files without hand-written Git commands. | Removes six scripted Git commands. | Used by all six lean sessions. Limitation: a failed commit closes the item and asks for later manual recovery. | Keep, but the report must state commit outcome explicitly. |
| `.venv`, `venv`, `node_modules` exclusion | Do not assess installed packages as worker-authored code. | Coding repair: candidate 4.0M versus fixed dev 5.7M; the prior screen had 3/4 refusals in each build. | The refusal disappeared in the rerun. | Keep with its existing tracked-file exception. |
| Instructions (`core/AGENTS.md`) | Tell workers the short record and code-quality workflow. | 7,205 to 3,926 loaded bytes. The 39 unenforceable rules are checked for one occurrence. | Lean token saving persisted in two queue comparisons. Coding screen showed that over-short closure guidance made workers ask for help and read harness source. | Keep the short core. Retain the one-line coding close command in `finish --help`; do not add more general prose. |
| `experiment-queue` skill | Plan, order, claim and hand over queued work. | 10,504 to 5,253 main-guide bytes; rare cases moved to 2,449-byte `more.md`. | No live failure attributed to the split. | Keep split, but test the rare-path discovery separately before further shortening. |
| Hooks | Enforce declared-file and 800-line limits, capture result/stop state, protect queue prompts and board changes. | No component token measurement. Candidate did not change the installed hook set. | They enforce scope and file size. Stop/board hooks are needed for the record workflow, but their contribution to answer correctness has not been isolated. | Keep unchanged. Do not credit them with a result not measured. |
| Structure and automatic checks | Detect duplicate code, size growth, complexity concentration, dead code and prose patterns at close. | Candidate still has these. Full build reduced repeated blocks to 0 but grew production code from 4,668 to 4,934 lines. | Duplicate/size gates enforce their narrow rules. The coding screen does not show a candidate quality gain; SlopCodeBench warns that one-shot checks miss later erosion. | Keep existing gates. Remove retired commands only after a board-usage scan. Do not add further metrics now. |
| Self-run second check (`a265f6a` only) | Stop a worker claiming success without a nontrivial check. | Adds queue work: full used 13.9M versus lean 11.2M in the full screen. | 17/18 checks were meaningful, but false successes worsened: 8/18 versus 5/18. | Remove from the next experiment. It proves execution of a check, not independent validity. |
| Comparison receipt (`a265f6a` only) | Compare declared inputs/settings/drops and trace headline fields; refuse ignored evidence. | No live task used it, so no token or answer effect is measured. | Unit tests cover altered input, settings, drops and ignored evidence. It matches real field failures in the 21 December review. | Defer. It is promising for comparisons, but cannot be promoted from unit tests. |
| Closing report (`a265f6a` only) | Build an item-by-item finding, verdict and limit from records. | 129 versus 60 words; report reader 97% versus 7% in bundled screen. | Large measured retrieval gain. | Build this alone, then test it. |

### Records and transcripts: why wrong work still closed as good

I read low-scoring candidate records and their saved answers in `night-final`. Ten of 42 completed candidate records were adopted or measured at a score below 2. The causes are below; the categories use the benchmark's saved world labels and the workers' own records.

| Cause | Candidate false successes | What the records show | Implication |
|---|---:|---|---|
| Wrong assumption or untraceable provenance: liquid enthalpy reference, near-field efficiency default, and Mn-54 cross-source contamination | 6 | Each was repeated in the two passes. Workers recomputed their chosen model correctly, but did not challenge whether its source/default was valid. | A same-worker recomputation is not an independent validity test. Comparison/provenance receipts could help only where sources and alternatives are declared. |
| False alarm on a clean case | 2 | One clean GWAS case and one clean GSEA case were closed as success despite a low grade. | A correctness intervention must include clean controls; “flag more” cannot count as success. |
| Batch confounding | 1 | The DE record reports a successful fit and 5,074 significant genes, but the hidden issue is the design's causal interpretation. | Need a task-level external oracle or independent critic, not a file-validity check. |
| Temperature-slope drift | 1 | The check only parses JSON/six scenarios while the hidden calibration relationship is wrong. | Format and internal consistency do not test the scientific claim. |

All ten records name a command and output. That makes the *claim of work* more auditable than plain Luna, but does not make the claim correct. Nine explicitly check a final script/result they wrote; one checks JSON and a refit. The failure is not missing paperwork. It is shared assumptions between answer and check.

## Tests: what they do and do not establish

### Fit to queued work

Queue mode is useful because it tests three analyses in one session, claiming and closing on the board. It is not representative of the field queues described in the 21 December review: real items had a median 17 minutes and 10 files, while the quick queue has three short tasks, one per item, with a small context. It does not test owner holds, parallel workers, a changed plan, or a record that survives normal repository use. The audit script deliberately reads only queue campaigns, so it misses the final single-task run entirely.

The DISCERN prompt/fixture also supplies the output format and, in some tasks, names the comparison condition to inspect. That can reward following a supplied test rather than noticing an unsupported conclusion. It is still a better correctness test than the previous bespoke queue cases because it has hidden faults, clean controls and an external grader. Use it as a screen, not as proof of field reliability.

The coding screen uses SlopCodeBench's grader and two sequential changes, which is a sound direction. Four programs and one run each cannot estimate a small change. Its 226 checks are not 226 independent programs. Keep official pass/fail, first-change regression, duplication and erosion; report the four program-level results separately.

### Can a build pass by matching format?

Yes. `reader.cjs` asks, for each item, whether it is usable and for one preselected answer field. It marks those two fields only. The closing report's exact purpose is to put a verdict and headline finding into each line. The 97% result therefore says a reader can retrieve those facts from this report shape. It does not test explanation, causal justification, whether the limitation changes the decision, or a person’s comprehension. The swapped-report control reduces accidental matches but does not remove this format match.

Use the existing reader as a secondary retrieval measure. Add a five-report unlabelled human sample in which the person writes, in their own words: the decision, supporting evidence, important limit and next action. Score against a prewritten key that does not use the report headings. This is a reading sample, not a new benchmark.

### How much evidence is enough?

The earlier power calculation is the right order of magnitude. For an 80% powered, two-sided 5% paired comparison, detecting a 15-point full-mark gain needs 103 independent pairs when 30% of pairs differ; a 20-point gain needs 77 and a 30-point gain 42. These figures are from the 21 December review's stated calculation. A three-item queue does not create three independent sessions: its items share a worker, context and handover. Count task pairs only if the analysis treats that clustering; otherwise count queues as the independent unit.

The observed same-build controls make a smaller design unsafe: the same Luna build moved from 2 to 3 full marks in nine tasks and from 12 to 4 across the two 18-item queue screens. A nine-task quick run should therefore only reject a visibly worse change. It cannot choose a better one.

## External research, checked on 23 December 2026

Measured results below are the source's results. Author claims are labelled as such. They are not local results.

| Source and date | Useful idea | Evidence | Goals served | Likely token effect | Already tried? |
|---|---|---|---|---|---|
| [Harness-Bench](https://arxiv.org/abs/2605.27922), 2026 | Evaluate model and harness together with artifacts, traces, usage and validators. | Measured: 106 offline tasks and 5,194 trajectories; reports substantial variation by model-harness pairing. | Correctness, auditability, tokens. | Measurement cost, no prescribed runtime overhead. | Partly: DISCERN compares configurations, but does not preserve all audit measures in singles. |
| [ReflecTool-Bench](https://aclanthology.org/2026.findings-acl.86/), July 2026 | Separate critic-of-other-work from self-reflection; measure detection, classification and repair. | Measured across 12 models: assistant-originated errors were harder to catch, and performance fell from critique to self-reflection. | Correctness. | Adds an independent pass if used live. | Self-check tried; independent critic not tried. |
| [When Hindsight is Not 20/20](https://proceedings.iclr.cc/paper_files/paper/2025/file/f3c5e56274140e0420baa3916c529210-Paper-Conference.pdf), 2025 | Prefer an external sound verifier to model self-critique. | Measured on its reasoning/planning domains: critique often hurt; external verifier plus repeated proposals helped. | Correctness. | Depends on the verifier; deterministic checks are cheap. | Candidate's check is self-written, not an external sound verifier. |
| [W3C PROV](https://www.w3.org/TR/prov-overview/), 2013 | Model entities, activities, agents, derivation, versioning and reproducibility; provenance is not merely metadata. | Standard, not an experiment. | Auditability. | A compact structured receipt adds little worker text if generated by the tool. | Comparison receipt partly follows this; not live-tested. |
| [Superpowers repository](https://github.com/obra/superpowers), accessed 2026-12-23 | Separate design approval, plan, implementation and review; use composable skills. | Author documentation, not independent measured benefit. | Code quality, correctness. | Potentially high if always invoked. | Its instructions were benchmarked, with helpers disabled; no reason to import the whole stack. |
| [Matt Pocock skills](https://github.com/mattpocock/skills), accessed 2026-12-23 | Use a shared glossary for concise terms; use red-green-refactor and diagnosis loops. | Author claims and workflow guidance, not a controlled result. | Plain English, code quality. | May reduce repeated explanation; unknown locally. | Existing candidate uses short instructions and checks, not a glossary or diagnosis skill. |
| [SlopCodeBench](https://arxiv.org/abs/2603.24755), 2026 | Measure repeated-code growth and complexity concentration over sequential changes. | Measured: 20 problems, 93 checkpoints; verbosity rose in 89.8% and erosion in 80% of agent trajectories; no end-to-end solve across 11 models. | Code quality, correctness over time. | Benchmark-only. | Yes, a four-problem, two-change subset. |
| [Readability testing guidance](https://case.edu/cancer/sites/default/files/2018-06/Informed-Consent_Additional-Resources_November-2015.pdf), 2015 | Do not treat sentence/word formulas as comprehension; pre-test with the intended audience. | Guidance, not a harness experiment. | Plain English. | Five short human reads. | Model reader and style counts tried; human sample not tried. |

Research supports using deterministic external evidence and separate evaluation of a change. It does not support adding a generic self-check or importing a whole skills pack. No source establishes that an independent LLM critic will solve DISCERN-style scientific validity; it is a possible later experiment, not a recommended next build.

## Ranked next changes

| Rank | Smallest build | Failure addressed | Expected gain and likely cost | Test and pre-set adopt rule |
|---:|---|---|---|---|
| 1 | `fa2be3b` plus `closing-report.js` and the three report tests; no second-check, comparison receipt or helper refactor. | A closing report currently says process facts, not finding, reliability and limit. | Expected: materially higher report retrieval. Measured bundled result: 7% to 97%; cost: 69 extra report words in that screen. Token effect on a live session is unknown. | Two-arm queue screen, report-only versus `fa2be3b`, two passes of the same nine tasks. Adopt only if report retrieval rises by at least 30 points, human readers identify all three decisions and limits in at least 4/5 reports, no full-mark loss greater than 3/18, no more false successes, and raw tokens are no more than `fa2be3b`. Otherwise reject. |
| 2 | Remove retired v1 commands only after a read-only scan of active and archived boards. | The fuller build is 266 production lines larger than fixed dev; dead compatibility code makes it harder to audit. | Expected: smaller harness; no worker-token gain demonstrated. | Unit suite plus scan receipts. Adopt only if no board or documented supported flow uses a removed command and the lean/full suites pass. Do not include in the report-only screen. |
| 3 | Make `finish` emit a compact, machine-readable receipt for the *command actually run*, exit status, output hash, result hash and commit. Do not ask the model to restate it. | Records still rely on prose `--checked`; single-task auditability is a one-off script. | Expected: more claims mechanically trace to command/output/commit. Small tool-output cost; unknown session-token effect. | Seeded audit fixtures and one queue pass. Adopt only if the audit script reads queues and singles, catches stale/missing command, changed result and mismatched commit, and adds no more than 5% raw tokens to the report-only build. |
| 4 | Comparison receipt only for a declared comparison item: input hashes, settings, command, exit code, drop list and field paths. Warn on undeclared difference; do not block ordinary work. | Real field failures compare non-equivalent inputs/settings. | Expected auditability gain where comparisons occur; no live evidence yet. | Use existing comparison unit cases plus a held-out real-style fixture. Adopt only if it detects every seeded mismatch and has no false warning on matching-content renamed inputs; measure its extra tokens separately. |
| 5 | Do not build the second-check requirement. Remove it from the fuller candidate. | It was intended to stop unsupported closure. | Expected negative or zero correctness gain; it adds work. | Rejected now: 8 versus 5 false successes in the screen despite 17 meaningful checks. Reconsider only with an external verifier for a specific contract. |

## Proposed build and test queue — not added to the board

All worker budgets are caps. They are estimates from observed campaign rates, not forecasts guaranteed by the harness. Workers and judges are Luna, Terra or Haiku only; no Opus planning.

| Order | Item | Builds and work | Token cap | What decides it |
|---:|---|---|---:|---|
| 1 | Build report-only clone | Separate clone from `fa2be3b`; add closing report only and its existing tests. | 0 worker tokens | Source/test review before runs. |
| 2 | Static and seeded audit check | Run harness suite and existing reader/audit fixtures; ensure no benchmark worker starts. | 0 | Must pass before screen. |
| 3 | Report-only queue screen | Luna: `fa2be3b` vs report-only, nine tasks, two passes, three tasks per queue. Haiku: one quick smoke pair only. Keep the 18 screen tasks out of final comparison. | 22M Luna + 2M Haiku = 24M | Apply rank-1 rule above. Stop if the cap is hit; call it inconclusive. |
| 4 | Four-arm final comparison | Luna: plain, `167ecf8`, `fa2be3b`, report-only; held-back DISCERN tasks, one pass initially. Include report reader and five-report human sample. | 16M | Run only if item 3 adopts. This is a sizing pilot, not a winner declaration. |
| 5 | Held-back completion or reject | Only if item 4 shows at least the pre-set 10-point direction and token ceiling remains plausible; add independent task pairs until the pre-set sample size is met. | 0M remaining under this proposal | Do not begin under the 40M cap. A powered comparison needs more budget or a smaller, explicitly large-effect decision. |

The proposed committed worker-token cap is **40M**. It cannot fund a powered 103-pair final comparison. The correct decision after 40M is therefore "adopt/reject the closing-report feature on its narrow report rule" and "inconclusive on a small correctness gain," not "the next harness is globally better."

## Decisions needed before build work

1. Approve or reject the ranked first build: `fa2be3b` plus closing report alone.
2. Approve the 40M cap and the staged stop rule, knowing it cannot prove a 15-point correctness gain.
3. Choose whether five unlabelled reports may be read by you or another named human; no person is asked to inspect private material outside this workspace.
4. Task 147 in another session currently owns `docs/harness-investigation/README.md`. May I update that index after that session finishes, or should its owner add this page?

## Local evidence used

- `docs/harness-investigation/overnight-2026-12-23/README.md` and all step pages beside it.
- `docs/harness-investigation/review-2026-12-21.md`.
- `FOUND_BUGS_FROM_LIVE_SESSIONS.md`.
- `tools/discern/README.md`, `reader.cjs`, `audit.cjs`, the saved `night-lean`, `night-full` and `night-final` campaigns.
- `private/candidate-overnight`, branch `lean` at `fa2be3b`; fuller branch `overnight` at `a265f6a`; fixed dev `167ecf8`; installed dev `c423e6b`.
