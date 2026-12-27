# The freeze and citation checks, written before the runs · prep-audit

**Ready.** Two scripts now do what the comparison guide asked a person to do by hand. Both were fixed before any comparison run existed.

## Freeze

[freeze.cjs](../../../tools/redesign/gate/freeze.cjs) records everything the comparison depends on: both commits, the test tools and prompts, the limits, all inputs, the client, the software versions and the run settings. `verify` names whatever changed since. It takes one second, so it can run before every resume and before the decision.

I wrote a trial record, verified it unchanged and then altered one line of the limits file. The script stopped with an error. Line endings alone do not count as a change.

## Citations

[citations.cjs](../../../tools/redesign/gate/citations.cjs) looks at every run. It finds the commits its closing message and board page cite and opens the answer in each. It compares that file with the recorded one and with the file that was scored. A wrong link by the new build fails the audit.

Tried on the first look, all 18 runs are accounted for:

| | dev | Candidate |
|---|---:|---:|
| Commit opens the scored answer | 2 | 3 |
| Wrong link | 0 | 0 |
| No commit cited | 6 | 6 |
| No record, because the run timed out | 1 | 0 |

So most sessions on both builds never commit their answer. Their record still names the file and its hash. This will leave many runs in the comparison without a commit to open. They are reported apart, not counted as passes.

## Checks

`node --test tools/redesign/gate/audit.test.cjs` · 2 passed, 0 failed · no model used

The planted cases are a right commit, an earlier version of the answer, a commit that does not exist, a message with no commit and an answer changed after the commit. Each gets the right label.

## Limits

- A number that looks like a commit is ignored unless the text calls it one.
- Opening the right file says nothing about whether the answer in it is right. The scores do that.

Task 218
