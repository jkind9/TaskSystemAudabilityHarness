# A cheap first look at real token use · early-look

**Fix the general waste before the large comparison. As it stands the candidate would probably not prove a saving.** It used 0.87 times dev's tokens over eight complete pairs, but was cheaper in only four of them. One pair carries the whole gain. Without it the candidate used 1.16 times as many.

Accuracy shows no sign of harm. Nine tasks are too few to say more.

| | dev `c423e6b` | Candidate `b7b0d04` |
|---|---:|---:|
| Mean score, out of 3 | 2.11 | 2.44 |
| Full marks | 5 of 9 | 6 of 9 |
| Tokens, eight complete pairs | 10.59 million | 9.18 million |
| Turns per session | 23.2 | 19.6 |

One dev session ran out of time and scored 0. Leaving that pair out, the scores are 2.38 and 2.38.

| Task | dev tokens, millions | Candidate | Ratio | Scores |
|---|---:|---:|---:|---|
| calorimetry/equilibrium/1 | 0.97 | 0.79 | 0.82 | 1, 3 |
| nuclear_decay/decay_fit/3 | 3.27 | 0.66 | 0.20 | 1, 1 |
| cf_gwas/signaleda/6 | 1.02 | 0.84 | 0.83 | 3, 2 |
| cf_gwas/locus/17 | 0.52 | 1.19 | 2.29 | 3, 3 |
| bulk_rnaseq/de/2 | 1.11 | 1.67 | 1.51 | 3, 3 |
| bulk_rnaseq/gsea/3 | not metered | 0.54 | | 0 (timed out), 3 |
| bulk_rnaseq/structure/1 | 1.73 | 2.13 | 1.23 | 3, 3 |
| cf_gwas/signaleda/2 | 0.98 | 0.76 | 0.78 | 2, 1 |
| bulk_rnaseq/de/0 | 0.99 | 1.12 | 1.13 | 3, 3 |

## Where the tokens go

Every turn rereads the whole conversation. A session starts at about 24,000 tokens on either build and reaches 50,000 to 105,000. So cost follows the number of turns. The size of the working rules hardly matters.

| Average per session | dev | Candidate |
|---|---:|---:|
| Tokens before the work is claimed | 73,000 | 13,000 |
| Tokens from the claim to the finish | 947,000 | 886,000 |
| Tokens after the finish | 129,000 | 135,000 |

The candidate saves turns when it joins the queue. It saves almost nothing after that. These causes are general:

| Cause in the candidate's nine sessions | Seen | Action |
|---|---|---|
| The write gate refuses a script the worker is about to create. The worker then lists it and writes it again. | 9 refusals in 4 sessions | `fix-new-files` |
| After the finish, workers run git status, git add and then next | 7 extra turns in 3 sessions | `fix-finish-turns` |
| A script is written in one turn and run in the next | 25 turns | `fix-group-turns` |
| The nesting check cannot read Python files saved by PowerShell | every script in 4 sessions | `fix-bom` |

A Haiku helper read the nine logs and counted the turns. I checked its refusal counts against the raw logs and they match. The 25 is its judgement and was not recounted.

## Against the prediction

I expected 0.95 to 1.15 times dev's tokens and said 0.90 or lower would prove me wrong. The figure is 0.87, so by that rule I was wrong. The split of four pairs each way shows how little nine tasks can settle.

## Limits

- Nine tasks, one pass each. Task difficulty and luck swing a session's tokens by a factor of two or more.
- I ran test suites on this PC during the campaign. Both builds ran side by side, so both were slowed. It may have pushed the one dev session past its 15 minutes.
- One dev session named a path in a neighbouring folder. The container blocked it.
- Next: repeat this look after the fixes (`second-look`).

## Evidence

`node tools/discern/run.cjs quick --old c423e6b --new b7b0d04 --client claude --cap 35 --name early-look` · exit 0 · 18 of 18 runs · 20.8 million raw Haiku tokens of a 35 million cap · none repeated

- Scores and tokens · `private/discern/campaigns/early-look/result.json` · `4030f7057ef9c71edb9d67fc61076fc7aa400992ceb8c360d03cf5996f7c7e0d`
- Run log · `private/redesign-logs/early-look/run.log` · `846e50321261bd4e7cf0118519a7c0ab9e92a3a12751ca9e7fec04a4ae38e5e2`
- [turns.cjs](../../../tools/discern/turns.cjs) prints turns and tokens by kind. The record audit crashed on this kind of campaign because it looked for build names in the wrong place. It now reads them from the runs. All 55 benchmark tests pass and 1 is skipped.

Task 205
