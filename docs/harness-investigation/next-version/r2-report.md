# Second round: keep the tool's report lines as they are

**Missed, narrowly. Not adopted.** The change was taken out again. The build is still `1c82b25`.

`finish` was changed to ask for the report lines "word for word", because one worker had rewritten them and dropped every limit. The test compared the three live messages as sent with the tool's own lines, which is what an unedited message would say. Four readings of each.

| | As sent | The tool's lines | Rule |
|---|---:|---:|---|
| Right, less the control | 55% | 54% | at least as high: **missed by 1 point** |
| Weak results the reader would build on | 3 of 12 | 4 of 12 | no more: **missed by 1** |
| What was learned | 81% | 75% | |
| What could make it wrong | 56% | 61% | |
| Whether to build on it | 72% | 72% | |
| Words | 105 | 120 | |

These gaps are far smaller than the reader's own noise. So the test shows no benefit, and it does not show harm. A change with no shown benefit stays out.

**What we learned about the reader**

- **One message can score anything from 0 to 78.** That is the range over four readings of the same text.
- **The same three messages scored 44% in the [last test](r2-reader.md) and 55% here.** The empty reply explains part of that.
- **Two readings of three messages cannot test a 30-point rule well.** The next reader test will use every live queue and four readings of each.

**A fix that stays.** The scoring script used to mark an empty reply as all wrong. It now asks once more, and stops the run if the second reply is empty too. A new test covers it. This changes the benchmark, not the build.

**Checked.** `replay-reports.cjs` with four readings: complete, 0.49 million tokens. Harness suite with the change: 447 passed, 0 failed. Bench tests: 50 passed.
