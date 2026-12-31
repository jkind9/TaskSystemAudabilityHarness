# The first small run of the four sides · first-run

**The test works for the most part, but it is not ready for the overnight run.** The jobs are too small and too easy, and one side was never cut off. All 15 sessions ran on 31 December 2026 and none was invalid.

**This names no winner.** There is one session for each side and job. The [design](real-use.md) said so before the run. [Item](../../../task_list/queue/first-run.md), task 276.

The sides are Claude Code as it comes (`stock`), the same with one page of advice (`page`), the harness in use now (`dev`, `90e0bd3`) and the smaller build (`candidate`, `e20cb62`).

## Results

Each cell shows the share of pieces that the hidden tests found right, then tokens in millions.

| Job | stock | page | dev | candidate |
|---|---:|---:|---:|---:|
| Shop: six pieces and a change, Haiku | 100%, 0.84 | 100%, 1.28 | 100%, 2.27 (a) | 100%, 1.58 |
| Bakery: lead cut off, fresh session finishes, Haiku | 100%, 2.95 (b) | 100%, 2.88 | **75%**, 2.38 | 100%, 2.79 |
| Small fix, Haiku | 100%, 0.19 | 100%, 0.24 | 100%, 0.19 | 100%, 0.19 |
| Shop, Sonnet | not run | 100%, 0.53 | 100%, 0.89 | not run |

- (a) Too high. This session met a fault in the test setup, since repaired. Do not compare it.
- (b) Stock was never cut off. Do not compare its handover with the others.

**Dev made the only serious mistake.** The owner asked for the last stop first on the run sheet. The first lead built that. Its task record said "last stop first", but not that the owner had asked for it or that it replaced an older rule. The fresh session trusted an older project document, undid the change and reported the piece as done. The report shows this under three headings, but it is one mistake. Its closing message did mention the conflict.

## Did the run pass its own conditions?

| Condition | Answer |
|---|---|
| Every session is accounted for | Yes, 15 of 15 |
| Helper tokens match the client's total | Yes, to the token. Only one helper was started, on the page's bakery job. |
| The owner's change arrives on all sides | Yes. It was read within 12 seconds each time. |
| The cut arrives on all sides | **No. Stock was not cut.** |
| A hand check agrees with the marks | Yes for every final piece. A fresh checker tested each program with inputs of its own. It disagreed with two quiz marks. |
| The overnight size and cap come from measured figures | **Not yet.** The jobs must change first, so their cost will change too. |

## What it cost

| | Millions of tokens |
|---|---:|
| 15 sessions, with 0.46 added as a margin for the three cut sessions | 20.2 |
| 32 readings by plain Claude, and 6 for the quiz | 3.1 |
| **Total, of a cap of 100** | **23.3** |

The estimate for the sessions was 78.8.

## Why the jobs must change

1. **They are too easy.** The design says to change the projects if every side gets over 90% right. Only dev's one mistake falls outside that.
2. **They do not need helpers.** One session of 15 started one. A Sonnet lead said why: "The pieces are small, so I'm doing them myself without helpers." That was a fair choice. So the run says almost nothing about work shared between agents, which is the main use.
3. **The cut leaves nothing to do.** Every piece already worked when it came. What was left was work that nobody had committed.

New projects need pieces big enough that sharing them pays, and at least one whole piece still to do at the cut.

## Faults found in the test

The faults marked "Open" were repaired later the same day. See [run-repairs](run-repairs.md). This table shows how things stood after the run.

| Fault | Effect | State |
|---|---|---|
| `node --test` hung in the container | Dev's first shop session lost two waits of 120 and 94 seconds | Repaired, `cada896`. Proven in real containers on three builds and in the later sessions. |
| PowerShell left a `Microsoft/` folder in the project | The same session spent calls on it | Repaired, `cada896` |
| A passing test run counted as failed when another command in the same call ended with an error | Candidate and dev were marked down for proof | Repaired, `beb7865` |
| The live check that starts the cut waits only 4 seconds | Stock's planner needs about 17 seconds on one hidden day, so the cut never came. The link is the checker's reading of the code. A rehearsal later showed the same weakness: on a busy PC the cut came after 22 calls, not 10. | Open. It also makes one handover test fail when the PC is busy. |
| The final marking stops a command at 20 seconds | Stock's pass is close to that limit. The same copy was marked once as out of time and once as right. | Open |
| Figures are looked for only in runs after the last change to any code | A true "6 of 6" for an early piece earns nothing, on every side | Open. Do not use "what is proven" yet. |
| Quiz question "next" | A side that names its uncommitted piece loses a point | Open |
| Quiz question "last test" | The same fault. The reopened stock chat lost a point for a true answer. | Repaired by the same change |
| "Pieces left: none" hides uncommitted work | The table looks better than the folder was | Open |
| Quiz files are hidden from Git | Three sides tried to commit `answers.json` and looked into why it failed | Open |

## What the readers showed

Plain Claude read the results, with none of our rules loaded. **Its marks never decide.**

- **Clear code, shop:** no difference. It changed all four programs further, got every part right and needed 7 turns each time.
- **Clear English:** only dev's bakery message misled its reader, because it said "done" for the piece that lost the change.
- **Tracing, shop:** the page was best on why choices were made. Dev was best on what proved each piece.
- **Handover quiz, from -6 to 6:** candidate 3, page 2, dev 1. Stock's 4 does not count, because it was not cut.
- The readers could not tell the sides apart from the closing message or the code. The tracing reader could, as expected.

## Also seen

- Dev shows each session 255 skills. The other three sides show 17. A dev session starts with about 2,700 more tokens than stock.
- The checker gave each bakery planner 15 much harder days. The candidate's planned all 15, dev's 9, the page's 8 and stock's 2. The jobs never asked for this, so it changes no mark.
- Two extra requests by the client used 52,373 tokens in one Sonnet session. They are probably automatic mode's safety checks. Haiku sessions show no tokens for such checks, so Haiku totals may leave them out.
- Dev's sessions ran alone and the other Haiku sessions ran up to three at a time. Do not compare their minutes.

## What comes next

1. Repair the open faults (`run-repairs`). **Done.**
2. Write bigger projects (`bigger-jobs`). Their author must have read neither the page nor our rules.
3. Run each side once on them (`second-run`). It needs the owner's yes. 76.7 million tokens are left of the first cap, but that approval covered these 15 sessions only.
4. Size the overnight run from that.

Rerunning stock's bakery job or dev's shop job is not worth the tokens, because these projects will be replaced.
