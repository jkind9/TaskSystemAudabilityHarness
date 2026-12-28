# Field report: the harness on a large game project, 28 December 2026

This covers 201 finished task records from one repository over three days. A Claude Code session led the work and up to five Codex workers ran at once. The repository has about 3,700 tracked files, and 3,005 of them are in Git LFS (Git's storage for large files).

I reproduced faults 4 to 7 in throwaway repositories, on the installed harness and on `candidate` at `c64275a`. Both behaved the same way. `dev` was not tested separately for those. Faults 2 and 3 come from comparing the branches and running the deploy script.

## Fixed

**1. `begin` and `finish` read every large file.** An LFS commit holds a small pointer, so every LFS file looked changed and was read in full. The records also claimed about 3,200 uncommitted files when Git listed 126 entries.

| | Before | After |
|---|---|---|
| `finish` checks, installed version | 58 s | 0.9 s |
| `finish` checks, `dev` | not timed | 1.3 to 1.5 s |
| `begin`, `dev` | over 100 s on `candidate`, stopped there | 0.9 s |

An LFS file now counts as unchanged when its size equals the size in its pointer. An edit that keeps the size is missed. The fix is on `dev` (`181b450`) and in the installed version. `candidate` does not have it.

**2. The installed version and `dev` had split.** They parted at `3dc340a` on 13 November. The installed version alone had `files add --copy-ok`, the commit reminder and the away notice. `dev` alone had the queue work. Task 113 joined the source files. At the time of this report the installed copy was still at `9e692d9`, the rollback point for the first deployment.

**3. Installing `dev` would have dropped a PC's own rules.** The old version kept them in `core/machine.md`. `dev` reads `~/.agents/harness-local.md` instead, and that file now exists on this PC. Another PC that still has `core/machine.md` needs the same step first.

## Faults reproduced before the fixes

Task 114 updated the shared list of code files and made the gate count writes by session. Anonymous calls still fall back to Git status. The finish command accepts pass and skip counts without an arrow, refuses reported failure counts and labels unsupported checks. The examples below describe the earlier behaviour.

**4. PowerShell and `.inl` files are never checked.** The file-type list leaves out `.ps1` and `.inl` (C++ include files). A 900-line file and a copied 14-line block both passed in those types. The same content in `.cpp` was refused. The write gate ignores them too.
Fix: add `ps1`, `psm1`, `inl`, `cc`, `hh`, `cxx` and `hxx`. The list is repeated in `checks/run.cjs` and `task-system/file-size.js`, so keep one copy.

**5. The write gate blames a session for another session's file.** Since task 113 it ignores files that were already uncommitted when the session started. It still blames work another session leaves behind after that. Session A leaves one code file uncommitted with no open task. Session B's first edit is then refused as "2nd+ code file this session". One Codex worker was stopped by a refusal like this.
Fix: count only the files this session wrote.

**6. `--checked` judges the punctuation and not the result.** "python -m unittest discover passed 326 tests" is refused with "names no check that ran", because it has no `->`. "python -m unittest -> 40 failed" is accepted and closes the task. 15 of the 55 logged commands containing `finish` were refused with this message, and each refusal costs a turn.
Fix: say that the arrow is missing. Refuse, or mark clearly, a result that reports failures.

**7. Checks that did not run look like clean results.** A C++ task gets "dead code on added lines: 0" and "complexity: n/a (no functions)", although neither check reads C++. 134 of the 201 records say "no functions".
Fix: write "not checked (C++)".

## Smaller points observed before the fixes

Task 114 also changed Codex task commands to use full paths. It added a spelling reminder for missing paths, clarified the branch check at deployment and kept state logging failures from blocking tools. The Python and prose observations below remain open.

- The documented command uses `$HOME`, which `cmd.exe` does not expand. A Codex worker hit "Cannot find module". Print a full path for Codex.
- Inside Codex's Windows sandbox, Python could not start in 62 records, so complexity was approximate. 66 records say vulture (the Python dead-code tool) is not installed.
- The deploy script says the installed copy "has changes that did not come from this repository" when its commit is on another branch here. It searches only the current branch.
- The prose check reports three sentences in a row that open with "the". At least 59 records carry that note. It never blocks, and I saw nobody act on it.
- `begin` accepts a misspelt path without comment.
- `--checked "... 2 skipped"` is refused as "names no check that ran", because the word "skipped" counts as not run.
- When the harness cannot write its state folder, every tool call is refused.

## What worked well

- All 201 records have a Left over section. That made it possible to pick up work after the lead session's context was summarised.
- Up to five workers shared one board with no repeated task number.
- The duplicate check stopped real copies in C++ files.
- The deploy script refused an unsafe deploy, and that is how fault 2 was found.
