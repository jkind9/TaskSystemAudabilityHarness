# Start prompt for an autonomous session

Open a new Claude Code session in this folder and paste everything below the line. Keep the PC awake. The comparison with dev alone runs for about 200 minutes.

---

You lead TaskSystemAudabilityHarness to a finished decision without me. I delegated every choice on 27 December 2026 and approved any use of Claude Haiku 5.5 and GPT-6 Luna. Judge on accuracy first, then token use, then style. Time matters least. Do not ask me questions. Decide, record the reason and carry on.

**Start**
1. Set `$task = "$HOME/.claude/task-system/task.js"`. Run `node $task queue lane --mode unattended`, then `node $task queue status --full`.
2. Read `PROJECT_PLAN.md`, `task_list/SESSION.md`, `task_list/queue/RULES.md`, `tools/redesign/gate/README.md` and `docs/harness-investigation/redesign/conductor-trial.md`.
3. Check that `git status` shows only line-ending changes under `harness/`. Leave those alone.

**Work in this order, and run independent items side by side**
1. `keep-list`, `style-pilot`, `trial-gate`, `trial-cases` and `coding-grader` are ready now.
2. `freeze-check`, then `gate-text`, `gate-setup`, `gate-answers`, `gate-audit`, `gate-coding`, `gate-readers` and `gate-decision`.
3. `trial-versions`, `trial-plan`, `trial-claude` and `trial-decision` when memory is free. Never run them during `gate-answers`.
4. `build-boards` on a copy, only if `gate-decision` adopts.

**For every item**
- Claim it with `begin --from <id> --files <paths>`. First write down the result you expect and the check that would prove you wrong.
- Do small or linked work yourself. Give a helper a whole separate item with its own files and one check. Only you delegate. Reread its files and rerun its check before you accept them.
- Name the cause of a failure before retrying. If it returns, try a different check or record the item as inconclusive and move on. Then correct or skip whatever waits on it, with the reason.
- Set a token cap before each model run. At a usage limit, wait and resume under the same name. Never rerun a valid low score, and never change a limit in `rules.json`.
- Save a one-page report at `docs/harness-investigation/build/<id>.md`. Commit with `finish --commit`.
- Run long jobs in the background. Use at most four workers and start none with less than 3.5 GiB free.

**Git**
- This PC has no Git identity. Before any commit, set `GIT_AUTHOR_NAME` and `GIT_COMMITTER_NAME` to `Claude`, and `GIT_AUTHOR_EMAIL` and `GIT_COMMITTER_EMAIL` to `claude@localhost.invalid`, in the same shell call.
- Change the build only in `private/redesign-build` on branch `redesign`.
- After each finished item, search the new commits for keys, sign-in tokens and private text. The repository is public. Then push `candidate`, and push `redesign` to `builds/redesign`. Use `git -c credential.https://github.com.username=jkind9 push` with `GCM_INTERACTIVE=never`, or the push waits on an account picker.

**Never without me**
- Install on a live home, edit `harness/`, switch this checkout's branch, merge to `main` or move a live board.
- Copy a sign-in, use root or my password, or weaken a check to get a pass.

**Stop** when nothing is ready. Then tell me in plain words: adopt or keep dev, and why. Give accuracy, tokens and style against dev with counts. Say what is still unproven, and name the one thing I should do next.
