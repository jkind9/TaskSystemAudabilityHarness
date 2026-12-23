# Freeze: the build that goes to the final

**Passed. The frozen build is `1c82b25`,** on branch `next` of the candidate copy. No later item may change it.

| In the build | Left out |
|---|---|
| Change 1, attempt 2: the closing report | Change 1, attempt 1 |
| Change 2: evidence lines | Change 4: removing old commands |
| Change 3: fewer steps | Change 5: "can this be relied on?" |
| A repair for a crash when two workers close items at once on Windows | |

| Check | Result |
|---|---|
| Harness suite | 447 passed, 2 skipped, 0 failed |
| Works a queue of three inside the Codex sandbox and the Claude container, no model | Yes, both |
| One Haiku task | Item closed, answer saved, 3 of 3. The candidate `fa2be3b` also scored 3. |
| Haiku tokens | 1.36 million, against 1.58 for the candidate |

**Over its allowance.** The Haiku check used 2.9 million tokens and was allowed 2.0. The estimate came from two shorter sessions. The queue has now used 8.1 of 40 million, and the final still fits.

**Noticed.** In single-task runs the request says to return only JSON, so the worker's last message is the answer, not a closing report. Reports can only be judged on queue runs.

**Checked.** `run.cjs check codex 1c82b25`, `run.cjs check claude 1c82b25`, `run.cjs long --client claude --name next-haiku`.
