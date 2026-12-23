# Candidate 6: closing reports a reader can use

**One of two bars met.** Commit `9dd832c` in the candidate copy.

Our sessions closed by listing files, commits and record numbers. They often left out what was found, though the record held it. Now the end of a queue prints a report built from the records, and the session sends that. Each line gives the item, its verdict, the finding and the main limit.

The same six saved sessions, read by the blind reader:

| | As sent | Built from the record | First sentences only |
|---|---:|---:|---:|
| Questions answered correctly | 22% | **83%** | 28% |
| Is the analysis usable? | 14% | 83% | 25% |
| What is the main number? | 33% | 83% | 33% |
| Words per report | 79 | 145 | 94 |
| Control: marked against another queue | 2% | 18% | 4% |

- **Met:** readers answer at least as many questions.
- **Missed:** the bar asked for 25% fewer words. The report has 84% more. The short form shows that cutting words this way also cuts the finding. The bar assumed the old reports held the answer in too many words. They mostly did not hold it.

It stays in the build because it gains on the reader measure the item names. It costs a session about 100 more words of output.

**Also changed.** `finish` asks for a summary that leads with the main result and whether it can be relied on. It points out a summary with more than five numbers or 50 words. The closing lines for ordinary work start with `Found:` instead of `Changed:`.

**Checked.** Three new tests. Full suite: 444 tests, with one failure that expected the old list of commands. That test was updated and passes.

**Limits.** These are saved records, not live sessions. `screen-full` measures live ones. The control rose to 18% because fuller reports share answers such as "usable" by chance.
