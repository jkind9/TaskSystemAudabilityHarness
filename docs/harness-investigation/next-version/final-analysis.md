# Final test, analysis: three queues of unseen tasks

**Inconclusive.** The run hit its token limit with 10 of 12 sessions done, and the rule set beforehand says an unfinished run is inconclusive. The part that compares the new build with the overnight candidate did finish. There, the new build met every limit, two of them with little or no room.

Each session is one GPT-6 Luna worker doing a queue of three analysis tasks nobody here had opened. Answers are scored 0 to 3. "Weak" means below 2. "Closed as good" means the record says `adopted` or `measured`.

## New build against the overnight candidate

Both finished all nine tasks.

| | Candidate (`fa2be3b`) | New build (`1c82b25`) | Limit | |
|---|---:|---:|---|---|
| Weak answers closed as good | 2 | 2 | no more than the candidate | met, no room |
| Full marks | 7 of 9 | 6 of 9 | at most 2 lower | met |
| Raw tokens | 7.69 million | 8.79 million | at most 15% higher | met: 14.2% higher |
| Report lines whose commit holds the scored file | 9 of 9 | 9 of 9 | all of them | met |

**The token figure is close to a coin toss.** By queue, the new build used 2.41, 1.25 and 0.56 times the candidate's tokens. Three queues cannot say which build costs less.

**The new build had one more weak answer, 3 against 2.** It closed that one as `inconclusive`. The candidate closed the same task as `adopted`, though its message did call the ranking unusable.

## All four set-ups

The two missing sessions are plain Luna and fixed dev on queue 3. So only the first six tasks have all four.

| First six tasks | Plain Luna | Fixed dev (`167ecf8`) | Candidate | New build |
|---|---:|---:|---:|---:|
| Full marks | 5 | 5 | 5 | 5 |
| Mean score | 2.67 | 2.67 | 2.67 | 2.50 |
| Raw tokens, millions | 5.4 | 3.6 | 4.1 | 6.8 |

No set-up gave more right answers. Five of the six tasks got full marks from everyone, so these tasks leave little room to tell the builds apart.

## What the closing messages look like

- The candidate's messages list files and checks. None gives the finding of all three analyses.
- The new build's messages give one line per analysis: the finding, how it was closed and the commit. They ran to 99, 86 and 130 words, under the 150 limit.
- In queue 3 the new build marked two results `measured` while the same line said "analysis usable no". One was right and one was weak. The report shows the conflict, but the record still counts the weak one as good.
- In queue 2 the worker rewrote the lines and left out all three limits the tool had supplied. One survived in the finding itself.

## What went over

- **The run used 25.6 million tokens. The plan allowed 22.** The runner stops starting sessions at 18 million, but three were still running. Sessions also averaged 2.6 million, against 1.8 expected.
- The two missing sessions were not run. They would take this run further over its limit, and they cannot change the comparison with the candidate.
- The queue has now used 33.7 of its 40 million.

## A fault in our own audit

The audit says the named check was "not found" for three of the new build's nine items. The session log shows all three checks ran. The records add words after the command, such as "plus CSV assertions", and the audit looks for the exact text. So its line "Named check really ran" is too low for the new build: 6 of 9 should read 9 of 9.

**Checked.** `run.cjs queue --name next-final`, then `audit.cjs`. A separate script compared each scored answer with the file inside the commit its report line names. Saved run: `private/discern/campaigns/next-final`.
