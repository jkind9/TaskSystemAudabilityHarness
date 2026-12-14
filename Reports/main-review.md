# Owner review of the complete proposed change

## In plain English

The repair touches 35 files. Moving main forward would also bring in 45 earlier commits. Those commits include local machine details, usage records and evidence archives. Keep this material private while reviewing it. Approval must name the exact deployed dev commit and the unchanged main commit.

## Compare the endpoints

| Revision | Commit |
|---|---|
| Main | `0c3e9d11129bc9ce8af84af6154872b9e42d2042` |
| Starting dev | `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` |
| Qualified product | `88db08d860fbde9c946de42a47d8099229121fcf` |

This comparison is a proposal. The [qualification](r08.md) establishes the product identity. Verify installation separately. In the release clone the named product reference makes the complete comparison reproducible even before deployment.

```powershell
$range = '0c3e9d11129bc9ce8af84af6154872b9e42d2042..88db08d860fbde9c946de42a47d8099229121fcf'
git rev-list --left-right --count $range.Replace('..','...')
git log --reverse --format='%H %s' $range
git diff --stat $range
git diff --binary --full-index $range
```

Main has no unique commits in this comparison. The proposed side has 46. The net change covers 315 paths with 46,252 additions and 306 deletions. The harness accounts for 57 paths with 2,939 additions and 220 deletions. The other paths are 143 board files, 92 follow-up study files, 20 kept-data files, PLAN.md, README.md and one file in docs. The earlier range alone touches 295 paths. The release overlaps 15 of them.

The full binary patch is local at `.git/recovery-120/main-to-product.patch` in this release clone. It is 3,960,370 bytes. Its SHA-256 is `39ab58120d8ddfec41c0a61e1eb0e95895b253acf79cba9e90f8a2b190cbbdc9`. A reverse apply check against the clean product passed. The complete log and path list are beside it. Keep these private.

## Review points

- The older changes include benchmark code, grades, costs, model and session information, 27 paths under task_list/.ids, the task journal, LANE and usage receipts. Review whether these belong on main. None of those paths is in the product-only commit.
- Added text matched user paths in 13 files, email-like text in five and UUIDs in 131. Four earlier ZIP files contain 810 entries. Of 507 entries read as text, 28 matched user paths, three matched email-like text and 205 matched UUIDs. Some matches may be examples.
- A limited search of added text and readable archive entries found no private key header, long bearer value or common GitHub, AWS or OpenAI key pattern. That does not clear all content for sharing. Binary entries and intermediate history need human review.
- The full diff has 102 whitespace warnings under task_list. The release-only diff has none. Earlier records and grades were left intact.
- The repair changes queue admission. For an unassigned job, join the queue first. Joining other runners or replacing one needs explicit owner confirmation. A queued takeover names the earlier session. The ordinary two-command path remains. The optional proof path requires a listed script with actual and expected values.

Keep r10-main waiting. If either endpoint changes, review the new full comparison before merging.

