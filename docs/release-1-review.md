# Release 1 review

Release 1 through 1B is built. The deployed tree matched the committed `harness/` tree before this review. Its `v2.2` tag is the intended rollback point, at `ee02109`, before Release 1. Paid live probes and the measured week are still needed before the release's effect on real sessions is established.

## Corrections

| Fault reproduced | Change and regression |
|---|---|
| An exempt copy sorting first hid copies between ordinary files | Check ordinary files separately; test exempt files before, between and after ordinary files |
| An existing away checker sent after `away.js off` | Recheck enabled state at every tick; turn it off during the checker's initial wait |
| Five minutes of Codex silence counted a long active turn as stopped | Require an allowed Stop for each observed turn; test active, refused and allowed Stops |
| Opening Codex without a turn then blocked notices | SessionStart alone does not count as working; test a quiet machine with that event |
| A malformed status timestamp counted as long-idle | Treat it as unreadable; test a nonnumeric timestamp |
| Missing credentials could record an empty automatic notice, and `away.js test` returned success without a successful send | Do not record a notice with no ready channel; setup test exits 1 for no channel or any failed send |
| Repeated Codex usage snapshots inflated token totals | Deduplicate cumulative usage snapshots, including duplicates just inside a report window |
| Tokens after `--until` entered the refusal total | Bound following-turn tokens by the report end; test a reply beyond the cutoff |
| Report commands accepted a bad end date or a reversed window | Reject both before reading transcripts; test both commands |
| Deploy tests ignored the plan's concurrency limit | Pass `--test-concurrency=4` to the deploy's test runner |

The independent review also found an error in the new replay tool: it paired an unnamed refusal across an intervening successful Stop. The tool now pairs only the latest refusal, leaves earlier unknowns unpaired, and has a transition regression. Both reviewers accepted the correction.

## Scenario review

An independent code reviewer checked commit `5213f39` against R1.2 and S7's fixture. S7 declares only `src/a.py`; `notes.txt` and `src/b.py` are unrelated dirt. Their removal from Files and inclusion in the two-file uncommitted count are correct. The prose word count drops because `notes.txt` is no longer judged. The unnamed change is accepted under the amended independent-review rule. No golden file was rewritten in task 29.

S8's five acceptance checks use real HTTP calls and the Node client. The scenario is a sequential script under three session ids, rather than three model sessions. It does not submit the browser form. A co-declared file appears in both task records: declarations grant edit scope and do not establish authorship. P7 will assign the contract to one writer and let the other sessions read it.

## Historical checks

The replay uses no model. Raw paths and outputs remain in ignored `private/replays-20261115/`.

- R1, 7 November through 15 November 21:20 UTC: 254 real-session refusals; 230 paired, 141 repeated pairs removed, 24 unpaired kept. The conservative projection retains 113 refusals. These are rule projections, not measured token savings.
- R2, whole history through that cutoff: 30 finish refusals, 29 for duplicate blocks. The printed examples contain 10 undeclared occurrences over 7 distinct paths. Historical source and declarations at each refusal were not reconstructed; this cannot prove a refused finish would pass. The owner's approval of copies remains outstanding.
- R3, the 191 finished records: 188 include 51,855 undeclared entries. Applying the current scope filter projects zero undeclared entries by construction. This does not recover who edited shared files.

The replay command is `node --max-old-space-size=2048 tools/replay-release.cjs --repo <repo> --since <ISO> --until <ISO> --out private/replays-20261115/report.json`. Stop counts use a start of 7 November; full-history attribution uses an earlier start. The report records its window.

## Weekly comparison

The old headline figures used several time windows. Task 29 fixes a seven-day baseline before computing it: 7 November 22:40 UTC through 14 November 22:40 UTC. It contains 162 tasks begun, 160 finished, 11 adopted, 134 repeated task/session refusals out of 204, and 161,900,167 tokens following refusals. Median task cost is 12,583,888 tokens over 130 records. Claude used 3,678,888,496 repository tokens; Codex used 601,794,783. The longest commit gap remains 94.4 hours.

docs/release-1-plan.md gives the matching 15–22 November command and targets. The measured week includes the original release and these fixes, so retain deploy times when interpreting it. No week-long success is claimed before 22 November.

Probe arithmetic is corrected: P1–P5 5.3M, P6 0.6M, P1–P6 5.9M, and P7 another 3M, totaling 8.9M. The cap remains 6M. P7 and a 9M cap have not been approved. The proposed runner must enforce actual usage and account for extra smoke runs.

## Verification and limits

The original source suite passed 251 of 253 tests. The final source suite passes 258 of 260, with the same two install-version tests skipped because `harness/` is a subfolder. All eight golden scenarios remain unchanged. All 14 release-tool tests and 21 source hook-validation checks pass. Both independent reviews approve the fixes. Deployment runs the full suite in a tagged clone, including the two install-version tests, before changing the installed copy.

The away notice remains off. No real WhatsApp or SMTP message was sent. VS Code permission-wait status, Codex's native hook spawning a detached checker, cancellation without Stop, and background commands remain live-probe questions. A working Codex session closed without Stop suppresses notices while its last event remains in the retained log; an event older than the last 4 MB can be lost. This is not a complete session-liveness service. The native probes must assess these limits before relying on the notice.

The source is committed before deploying locally through the deploy script. Remote publication is a separate action; no push is part of this review.
