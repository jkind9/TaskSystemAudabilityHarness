# Continue on another PC

**23 December 2026.** GitHub holds the code, plans, task records and harness builds. It also holds the three older study histories that current tools read. It does not hold the raw benchmark evidence or superseded drafts, because this repository is public. Those travel in a separate folder, called the transfer folder here, that the owner copies by hand.

## 1. Get the code

You need Git and Node.js 22. Python 3 is optional. On Windows, run every command here in PowerShell. In Git Bash the archive test and the unpacking step fail, because its `tar` reads `C:` as a server name.

```sh
git clone -b candidate https://github.com/jkind9/TaskSystemAudabilityHarness.git
cd TaskSystemAudabilityHarness
git config user.email <your commit address>
```

| Branch | What it is |
| --- | --- |
| `candidate` | Current work: plans, benchmark tools and the task board. Start here. |
| `dev` | The harness installed on the first PC |
| `main` | The published harness |
| `archive/*` | Three older study histories that current tools read. See step 3. |
| `builds/*` | Harness builds the tests compare. The clone brings them, so `tools/discern` finds a build by its commit. |

The builds in the current plan are `167ecf8` (fixed dev, `builds/release/120`), `fa2be3b` (the overnight candidate, `builds/lean`) and `1c82b25` (the new version, `builds/next`).

## 2. Install the harness

The installed harness runs from its checkout, so give `dev` a folder of its own and keep it there.

```sh
git worktree add ../harness-live origin/dev
cd ../harness-live/harness
node tools/install.cjs
node tools/validate.cjs
```

Look for `"status":"pass"`, then restart the assistant.

## 3. Pick up the work

1. Read [where the redesign stands](harness-investigation/redesign/README.md). It is the current work and has a prompt to paste. The earlier [plan for the next version](harness-investigation/next-version-plan.md) and [second round plan](harness-investigation/next-version/round-2-plan.md) are paused.
2. From the top of the `candidate` checkout run `node "$HOME/.claude/task-system/task.js" queue status --full`.
3. Check the first PC has stopped. **Only one PC may run the queue.** The board cannot see a session on another machine.
4. Put the older studies where the tools look for them. The first line is needed for live `tools/discern` runs, the other two for `follow-up/fyld-queue`.

   ```sh
   git update-ref refs/archive/2026-11-27/study6-contained-retest origin/archive/study6-contained-retest
   git worktree add --detach private/claude-day-benchmark origin/archive/claude-day-benchmark
   git worktree add --detach private/fyld-variants origin/archive/fyld-variants
   ```

5. If an open record belongs to a session that has ended, take it over with `task.js adopt <id>`.

Reading, planning, code changes and the tests below work from the clone alone.

```powershell
node --test (Get-ChildItem tools/discern/tests/*.test.cjs).FullName
node --test (Get-ChildItem tools/benchmark-viewer/tests/*.test.cjs).FullName
```

Expect no failures. One of the 53 `tools/discern` tests is skipped until Superpowers is downloaded.

## 4. Restore the private parts

Skip this unless you will run benchmarks or check old results. From the top of the `candidate` checkout, with `<transfer>` as the copied folder:

```sh
git fetch <transfer>/local-only.bundle "refs/archive/*:refs/archive/*" "refs/transfer/*:refs/transfer/*"
tar -xzf <transfer>/evidence.tgz
cp <transfer>/kept-data-MANIFEST.md kept-data/MANIFEST.md
git update-index --skip-worktree kept-data/MANIFEST.md
node tools/audit-matched.cjs coordination112b
```

- **The manifest** also lists the private evidence. The `skip-worktree` line stops Git from committing those extra lines. The audit on the last line proves the evidence arrived whole.
- **The bundle** holds superseded drafts, old stashes and parked work. Nothing current reads them.
- **The evidence** holds the ignored parts of `kept-data/`, `docs/` and `private/discern/`. The `README.txt` beside it lists what was left out.
- **Live runs also need** the tools under `C:\tmp\h6`, Docker, WSL and a fresh sign-in to Claude and Codex. Follow [Setting up](../tools/discern/README.md#setting-up). Sign-ins are never copied.

## Before you leave a PC

Finish or stop the running item, commit the board, then run `git push origin candidate`. Copy `private/discern/` and `kept-data/MANIFEST.md` again if a benchmark ran.
