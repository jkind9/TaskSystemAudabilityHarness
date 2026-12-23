# Final test, reading: reports from the unseen queues

**Inconclusive. The model reader was not run.** The queue had 0.3 million tokens left and this step may use up to 0.5. The rule on the board says not to start a run that could pass the 40 million cap.

**Your six reports are ready:** [owner-reading.md](owner-reading.md). They are two reports from each of three harness versions, picked and ordered by a script with a fixed seed. File paths and version names are removed. It should take about 15 minutes. The list of which is which is kept outside this folder, and this page does not name it.

**Two limits of that sheet**

- One version always writes one line per analysis, so you may guess which reports are its own.
- The new build passes if you can say what was found, and whether to use it, for at least 5 of its 6 analyses.

**What we have so far.** On 12 saved queues from practice tasks, the new report scored 72% with the model reader after the control, against 24% for the messages as sent ([page](next-report2.md)). Those reports were built afterwards from saved records. The live reports have not been scored.

**Left to do.** Score the ten finished live reports in a later round with its own token limit: `reader-open.cjs private/discern/campaigns/next-final 2 0.5`.
