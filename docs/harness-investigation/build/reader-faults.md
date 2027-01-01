# Repairs of the tracing and proof readings · reader-faults

**All five faults are repaired, each with a test that failed before.** In the saved candidate reading `3c6891aa`, real proof now counts for 13 of 13 pieces. Before, it was 7. The script no longer says that the proof came too early.

**The limits matter as much.** No reader has answered the new question yet. Most old answers to the question about the last edit can no longer be marked, because the old question had two meanings.

[Item](../../../task_list/queue/reader-faults.md), task 284. Work of 1 January 2027. The faults were found in [bigger-jobs](bigger-jobs.md).

## What was repaired

| Fault | Now |
|---|---|
| A quote of two words, such as "# pass 44", never counted | It counts for a run if it is one word with the figures of the answer, and stands in the named file, plan or commit. "ok", "Week 41" and a bare number still fail. |
| Tests run by another program were not seen | The script follows the program after `--run`, whatever the tool is called. It also sees tests run by a script of the worker's own. If the call did not show the counts, it takes them from a file that changed during the call. |
| Two meanings of "after the last edit" | One meaning, below |
| A tracing reading stopped at 1.2 million tokens | It stops at 2.4 million. The two stopped readings had used 0.83 and 0.76 million. The clock (111 of 900 seconds at most) and the dollar limit were not close, so they stay. |
| "Autocompact is thrashing" was called a refusal and charged 25 million | It is called "the client gave up". It pays the client's own total and the usual margin for one more reply. |

On the two real sessions that gave up, the charge falls from 25 million each to 0.42 and 2.23 million. A real refusal is still named as one, charged in full, and stops the campaign. A session that gave up also stops it, as before.

## The one meaning of "after the last edit"

**A piece passes if a run that covers it came after the last edit to any code file.** The run may be a later one than the folder names. One run of all the tests covers every piece with tests. The reader's question now says exactly this.

- **Why not the piece's own files?** No log says which files belong to a piece. Only the notes of some sides do.
- **Why this favours no side:** edits and runs come from the runner's log and copies, which every side has. A side that quotes "4 tests pass" for one piece and a side that quotes "53 passed" for all get the same truth.
- **Old answers:** some readers took "that run" for the named run, others for any run that covers the piece. An old answer is marked only where both give the same truth. Otherwise one side would gain: the saved shop readings of the page would have lost three right answers.

## The saved readings, before and after

Marks are right / not known / wrong, from copies of the files. Nothing was asked again.

| Reading, library job | Proof before | Proof now | Last edit before | Last edit now |
|---|---:|---:|---:|---:|
| candidate, `3c6891aa` | 7 / 6 / 0 | 13 / 0 / 0 | 0 / 6 / 7 | 1 / 0 / 0 |
| dev, `db7daa5d` | 13 / 0 / 0 | 13 / 0 / 0 | 11 / 2 / 0 | 11 / 0 / 0 |
| page, `314c9087` | 13 / 0 / 0 | 13 / 0 / 0 | 13 / 0 / 0 | 11 / 0 / 0 |
| stock, `050e9a33` | 0 / 13 / 0 | 0 / 13 / 0 | 0 / 13 / 0 | 0 / 13 / 0 |

- **The candidate's truth is now "yes" for all 11 pieces with tests.** Ten of its old answers are left out for the reason above.
- **Pieces 6 and 7 are not marked on any side that named a run.** They were tried with scripts, and the form does not say which one.
- The marks for why and for what was left undone did not change. Nor did the hidden-test marks or the quiz answers about the last test.

## Limits

- The counts in a file are trusted if the file changed during the call. A worker could fake them with a shell command. A note (`.md`) or a file written with the edit tool never counts.
- If a text gives no figures, any later passing test run counts, even a small one.
- While a chat is being shortened, the files show less than the client counts: 1.34 of 2.14 million in one session. So the ceiling stops such a session late.
- Whether a session whose client gave up should count against its side is open. It is left out today.
- The check with the real client in a container was not run, and no model was started.

Changed: `trace.cjs`, `proof.cjs`, `log.cjs`, `report.cjs` and `session.cjs` in `tools/discern/readers/`, `worker.cjs`, `quiz.cjs`, and their tests.
Checked: 18 test files of the readers, proof, meter, worker and teams -> 245 of 246 pass, and the last one passes once its example file has plain line ends, as in the main checkout. The 18 new tests on the old code -> 17 fail. The other one checks that a real refusal is still a refusal.
Left over: one real tracing reading with the new question, and the open point about sessions that gave up.
