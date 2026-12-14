# The candidate on the corrected Release 120 build

14 December 2026

## In plain English

The control build had a stall that the candidate had already fixed. A comparison between them could have credited the candidate for a release repair. Both now sit on the corrected release, so the only difference between them is the candidate's own work. Both passed every check again. No model ran and nothing was installed.

## The two builds

| Name | Commit | Harness tree | Local branch |
|---|---|---|---|
| Control, corrected fixed dev | `167ecf802d805b2668cf00e36b5e1ce105efb9cd` | `890d66ac198959d0b880a2a7b11cdb6c5f69e17f` | `base/120b` |
| Candidate | `b435b4863eed8e26b364c48836abb3e3a23df199` | `f9cfb59bd2f92980aedf02e49c09667bf88ab2a9` | `candidate/120b` |

The control is the qualified Release 120 build `88db08d` plus one commit. That commit stops the check supervisor stalling inside the Windows benchmark worker, makes `finish` refuse `--summary`, `--left` or `--verdict` after `--run`, and corrects the queue guide's example. Its own report is `../release-120/Reports/r08b.md`.

The candidate is the control plus the same six commits as before: the optional short reader, the four product changes and the correction to numerical errors. They were replayed onto the control with no conflict.

    git diff 88db08d cfb4602 | git patch-id --stable
    git diff base/120b candidate/120b | git patch-id --stable

Both print `00d0c86f2308e3d265687d4ecae154d2edad5483`. The candidate's changes are the same 17 files, 609 additions and 37 deletions. Against the earlier fixed candidate `73c14af` the new candidate differs only by the guard and its test. The working branch `candidate/fixed-88db08d` has the same harness tree as the candidate.

## What ran

Windows, Node v22.23.5. Each qualification used a new clone in a new temporary folder with a new home.

| Check | Control `167ecf8` | Candidate `b435b48` |
|---|---|---|
| Full suite | 419 tests. 417 passed, 2 skipped. | 432 tests. 430 passed, 2 skipped. |
| The 2 skipped tests in the tagged history checkout | Both passed. | Both passed. |
| Quick scenarios and board context | 18 passed. | 18 passed. |
| Validation | 21 passed. | 21 passed. |
| Archived Haiku finish, summary before `--run` | 1.2 s. 7 of 7 checks, 3 of 3 defects, 1 of 1 accepted. | 2.4 s. Same result. |
| Archived Haiku finish, as the live worker sent it | Refused in 0.5 s. Task still open. | Refused in 0.5 s. Task still open. |

Logs: [control](rebase-120b-control.txt) and [candidate](rebase-120b-candidate.txt).

The [paired examples](../study/implemented.test.cjs) now name these two commits. Both tests passed. The candidate still blocks the wrong export, keeps the failure in the handover, sends the task reminder once and enforces a requested worker label. Removing each change still loses only its own effect.

All study checks together gave 41 passes and 1 failure out of 42. The failure is `study/combine.test.cjs`. It requires the working checkout to hold the earlier trial's harness tree `2545a64`, so it fails on every later commit, as [the implementation report](implementation.md) already says. It passes at its own commit.

    node study/qualify.cjs 167ecf802d805b2668cf00e36b5e1ce105efb9cd control
    node study/qualify.cjs b435b4863eed8e26b364c48836abb3e3a23df199 candidate
    node --test --test-reporter=spec study/implemented.test.cjs
    node study/quick-finish.cjs --revision <commit> --run-last
    node study/quick-finish.cjs --revision <commit>

## Limits

- These are local fixture results. Whether a live model now puts its summary in the right place, or recovers after the refusal, is untested.
- `study/schedule.json` for card 24 still names the earlier trial `bea0339`. Card 24 has not been prepared.
- Earlier reports describe `cfb4602` and `73c14af`. They stay as written. Use the two commits above for any new comparison.
