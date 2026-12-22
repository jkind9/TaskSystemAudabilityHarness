# Adding public coding tasks to the runner

**Passed.** `tools/discern/coding.cjs` gives a worker two changes to one program, in order, from SlopCodeBench. Prompts and grader are unchanged and pinned to the versions used in November and December.

| Check | Result |
|---|---|
| A saved submission is graded again | 17 of 33, the same as before, with every named check giving the same outcome |
| Empty submissions, first change | 0 of 33, 0 of 41, 0 of 39, and 4 of 32 for `file_backup`. Those four are known: the November study found the same. |
| Empty submissions, second change | 0 of 41, 0 of 73, 0 of 62 and 4 of 50 |
| The second change's suite repeats the first's checks | Yes, all 145 of them. One grading at the end therefore shows both new work and what it broke. |
| Every problem lays out for plain Luna and fixed dev | 8 of 8, both requests present |
| Tests | 43 of 43 pass |

The program is also measured for tangled functions, repeated lines and size, without its tests or the set-up's own files.

**Limits.** There are 226 checks per set-up but only four programs, so this can show a large fall in quality and little else. One pass has no repeat to show chance.

Docker Desktop was started for this and stopped again.
