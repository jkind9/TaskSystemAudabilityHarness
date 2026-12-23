# Final: the candidate also works on Claude

**Inconclusive. Nothing broke, but the run was too small to test the bar.** The plan needed about 27 million tokens and about 5 million were left under the night's cap. I ran single tasks on Haiku instead of queues of three, and stopped at 2.4 million.

| | Fixed dev `167ecf8` | Candidate `fa2be3b` |
|---|---:|---:|
| Sessions finished | 2 | 1 |
| Items closed on the board | 2 of 2 | 1 of 1 |
| Board commands refused | 0 | 0 |
| Score on cf_gwas/locus/17, out of 3 | 3 | 3 |
| Tokens on that task | 1.26 million | 0.86 million |
| Score on cf_gwas/signaleda/2 | 2 | not run |

The candidate also passes the check without a model: a queue of three items is claimed, closed, committed and continued inside the Claude container.

**Not tested on Claude:** a live queue of three, the coding problems, and whether the token saving holds. One pair of sessions cannot show any of these.

**Cost.** 3.3 million tokens and 10 minutes. The night's total is about 148 million of 150 million.
