# Bench: open questions, single-task audit, timed-out sessions

**Passed.** The three measures the next version needs now exist. No model was used.

1. **Open reader questions.** A fresh Luna reads a closing report and says what was learned, what could make it wrong, what to do next, and whether to build on it. The questions avoid our report's headings, so a build cannot pass by copying the wording. A second Luna marks the answers against the saved results and against a different queue's results, without being told which is which. The table also counts weak results (below 2 of 3) that the reader would build on. Not yet run on real reports: that is the next item.
2. **The audit reads single tasks.** On the final overnight run (`night-final`) it finds 10 of 85 results changed after closing, 5 in each build. That matches the count made by hand in the review.
3. **Timed-out sessions no longer count as free.** A Codex session stopped by the clock reports no tokens. Its pair is now left out of the token figures, and the report says how many.

**A stricter reading of checks.** Some named checks run a script that already holds the answer's main number. It either wrote the answer or compares it with itself, so it no longer counts as evidence. In `night-final` a meaningful check was found for 7 of 43 fixed dev records and 8 of 42 candidate records.

**Limits.** The marker is also a Luna, so it can be wrong. The control shows how often it says "right" by chance. The script finds a check by matching the record's words to a command, so a check described loosely counts as not found.

**Checked.** `node --test tools/discern/tests/*.test.cjs`: 48 passed, 0 failed. `node tools/discern/audit.cjs private/discern/campaigns/night-final`: 5 of 43 and 5 of 42 results changed.
