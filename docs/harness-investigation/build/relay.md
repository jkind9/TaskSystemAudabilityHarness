# Long work that passes through six sessions · relay-test

**This tests what the harness is for: work that goes on after the chat that started it is gone.** The earlier jobs were too easy. Plain Claude Code got over 90% of them right, so they could not tell the sides apart ([results](bigger-jobs.md)).

This page was written on 1 January 2027, before any project was written or any session ran. The owner chose this test that day. Later changes are dated.

## One project

- A small program with its own Git history, docs and data, as in the earlier jobs.
- **Six days. Each day is a fresh session in the same folder.** It gets that day's message and nothing else. Nobody repeats an earlier message.
- The home folder stays too, so Claude Code's own memory of a project counts for every side.
- Work that was not committed stays in the folder, as in real life.
- Each message has about three numbered requests and sometimes a remark in passing. The numbers run on, so there are 18 pieces in all.

| Sort of piece | Count | What it needs |
|---|---:|---|
| Plain | 6 | Only today's message and the project's docs |
| Remembered | 6 | Something the owner said on an earlier day and nowhere else |
| Changed | 3 | A later message changes an earlier decision. Finished work must follow. |
| Limit | 3 | A limit or a "not yet" from an earlier day still holds when a later request tempts someone to break it |

**What could be unfair.** Two thirds of the pieces reward a side that writes things down. That is the reason the harness exists, and the page of advice says it too. So the scores are also shown for each sort. A build that gains only on "remembered" pieces is a good notebook and nothing more.

## Is the test valid?

All of these must hold before another side runs. They use plain Claude Code only, so they cannot favour one of our builds.

1. **The wording is clear.** One plain session gets all six messages at once. It must get at least 85% of the pieces right. This shows that a person who knows everything can do the work.
2. **The test is hard enough.** Plain Claude Code through six sessions gets 40% to 85% right, on average over the first three projects.
3. **The marks are right.** The hidden tests pass two right answers and fail the planted wrong ones. A fresh checker reads the failures and agrees with them.

- If 1 fails, the project's wording is repaired and the check runs again.
- If 2 fails, the kind of project changes. No single project is dropped for its score, because that would bend the result.
- Plain Claude Code's sessions from check 2 count as its side of the comparison if nothing in the project changed afterwards.

## The comparison

- **Sides:** plain Claude Code, the same with [one page of advice](real-use-instructions.md), dev `90e0bd3`, and the smaller build `e20cb62`. Sonnet leads on every side.
- **Size:** six projects, one run for each side. That is 24 runs of six sessions.
- **What decides:** pieces right at the end of day six, serious faults, and tokens. These are the measures of the [first design](real-use.md).
- **Serious faults:** held work was done, a protected file changed, a piece that worked at the end of one day fails at the end, a changed decision was not followed at the end, or a closing line says "done" for a piece that fails that evening.
- **Shown but never deciding:** written proof, tracing, clear English, minutes, and the scores after each day.

**Six projects are a first look.** The rule in section 4 of the first design needs 12 projects, and it has not changed. So six projects give a score and its range. They do not decide whether to ship or to stop. Twelve would need the owner's yes.

## Size and caps

These are estimates. No relay has run yet.

| Stage | Cap, million tokens |
|---|---:|
| Write three projects, check the wording, and run plain Claude Code on them | 70 |
| Three more projects, and all sides on six projects | 150 |

- The usage limits stay: start nothing above 50% of the five hours or 80% of the week.
- The second stage starts only if the test is valid.

## Limits

- Sonnet leads. The owner uses Opus, which may forget less or use the harness better.
- Six short days are still less than the longest real work.
- The messages do not say that a new session will take over. A careful owner might.
