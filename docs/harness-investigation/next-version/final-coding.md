# Final test, coding: two unseen problems

**Inconclusive. The new build never ran.** The run reached its token limit after two of six sessions, both on the first problem, `sith` (a Python code-completion tool). So this page says nothing about whether the new build writes better or worse code.

| `sith`, one session each | Plain Luna | Overnight candidate (`fa2be3b`) | New build (`1c82b25`) |
|---|---:|---:|---:|
| Official checks passed | 62 of 75 | 68 of 75 | not run |
| Program lines, tests included | 476 | 738 | not run |
| Share of complexity in tangled functions | 75% | 77% | not run |
| Repeated lines | 0 | 0 | not run |
| Raw tokens | 1.30 million | 4.74 million | not run |
| Minutes | 9 | 22 | not run |

The second problem, `eve_jump_planner`, was not run by any set-up.

**Why it stopped.** The candidate's one session used 4.74 million tokens. Its four earlier coding sessions used 0.5 to 2.2 million. It ran 51 commands against 27 for plain Luna, 11 of them on the task board. 98% of its input was earlier conversation sent again, which the token count includes in full. One session cannot say whether the harness or the problem caused this.

**Budget.** This run used 6.03 million tokens. Its limit was 6. The queue has now used 39.7 of its 40 million, so the other four sessions cannot run in this queue.

**Checked.** `coding.cjs run --name next-final-coding`, then `coding.cjs grade next-final-coding`. The grading program reports 71 checks collected but gives a result for 75 with different names. The table uses the 75. I did not find out why its own count is lower.
