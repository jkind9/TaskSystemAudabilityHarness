# Candidate 3: shorter instructions

**Passed.** Commit `b05f3ad` in the candidate copy.

| Text | Fixed dev | Candidate | Smaller by | Bar |
|---|---:|---:|---:|---:|
| Loaded in every session | 7,205 bytes | 3,926 bytes | 46% | 30% |
| Queue guide, read once per queue | 10,504 bytes | 5,253 bytes | 50% | 30% |

Less common queue cases moved to a second file of 2,449 bytes, `more.md`. The guide says when to read it.

**Removed because a tool already says it when it matters:** the reminder about an open task at the end of a session, which copies block `finish`, how to choose between several open records, and what `begin` and `finish` write into a record.

**Removed as repeats or rare detail:** two worked examples, the list of what `finish` measures, and the steps for evidence others can check again. `T finish --help` gives those steps.

**Kept.** A new test names 39 rules that no tool can enforce and checks that each appears once in its file. It also checks that the text names only commands that exist.

**Checked.** Full suite: 429 tests, 0 failures, 2 skipped as before. One older test now reads the short form of the command.

**Limit.** Shorter text is only useful if workers still follow it. `screen-lean` tests that live.
