# Change 4: remove old commands that no board uses

**Not adopted. Nothing was removed.** Boards no longer use the old commands, but the installed `night-shift` skill does.

| Looked at | Found |
|---|---|
| Logs of nine boards on this PC | Last use: one `move` on 26 November, in FYLD_research. The others stopped on 13 October or never used them. |
| 258 session logs changed since 9 December | The names appear in text. My search found none of them run as a command. |
| Installed skills | `night-shift` tells its workers to use `new`, `start`, `move`, `ready`, `verify`, `renumber` and `lint`. `clarify-task` uses `start`. |
| Named by no installed skill | `audit` only |

The rule was: a command that an instruction still names stays. Seven of the eight stay. Removing `audit` alone could not bring the task system under the target. It is 4,881 lines now, against 4,668 in fixed dev.

**For the owner.** Is `night-shift` still wanted? The queue does the same job now. If it can go, the old commands, their guides and their checks can go with it.

**Limits.** Only this PC was searched. The search for commands in session logs matched one way of writing them, so it could miss others.

**Checked.** Read-only searches of board journals, session logs and installed guides. No code changed, so the harness suite result from change 3 stands: 447 passed, 0 failed.
