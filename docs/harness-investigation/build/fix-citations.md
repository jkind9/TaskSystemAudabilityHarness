# Find commit IDs that hold no letter · fix-citations

**Fixed before any comparison run.** The [citation check](prep-audit.md) skipped a short commit ID when it held digits only. That is about 4% of seven-character IDs. A cited commit would then have been reported as "no commit cited".

My test failed on its first run inside `finish` and passed on the second. I ran it 12 times at once to see whether it was unreliable. All 12 failed together. They were created in the same second, so they shared one commit ID, and that ID had no letter. The fault was in the script.

Now the repository decides whether a number is a commit. A number the text itself calls a commit also counts, even if the repository does not know it. That is reported as a wrong link.

- The test passed 32 of 32 times, in four groups of eight.
- The first look gives the same table as before: 18 runs accounted for, no wrong link.
- No model was used.

This item replaces `prep-audit` as what `freeze-check` waits for, because the scripts it checked have changed.

`node --test tools/redesign/gate/audit.test.cjs` · 3 passed, 0 failed · Task 219
