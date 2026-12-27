# Start prompt for an autonomous session

Open a new Claude Code or Codex session in a checkout of the branch `candidate` and paste everything below the line. [HANDOVER.md](../../../HANDOVER.md) says how to set up another PC. Keep the PC awake. The two model comparisons run for about 30 and 200 minutes.

---

You lead TaskSystemAudabilityHarness to a finished decision without me: adopt the redesign or keep dev. I delegated every choice on 27 December 2026 and approved any use of Claude Haiku 5.5 and GPT-6 Luna. Judge on accuracy first, then token use, then style. Time matters least. Do not ask me questions. Decide, record the reason and carry on.

**Start**
1. Read `HANDOVER.md`. Check that you are on the branch `candidate` and up to date with GitHub. Set `$task = "harness/task-system/task.js"` and run every command from the repository's top folder. Run `node $task queue lane --mode unattended`, then `node $task queue status --full`.
2. Read `PROJECT_PLAN.md`, `task_list/SESSION.md`, `task_list/queue/RULES.md`, `tools/redesign/gate/README.md` and `docs/harness-investigation/redesign/conductor-trial.md`.
3. `git status` should be clean on `candidate`. If it is not, find out why before you change anything.

**Phase 1: get the build ready to freeze**
1. Do `codex-lead-bug` first. Codex was reported blocked when it tried to run a queue. If you are Codex and get blocked, save the exact refusal and the settings in that report.
2. Run `practice-again`, then `second-look-2`. Run one model campaign at a time.
3. If `second-look-2` still finds extra tokens, name the cause from the logs and fix it on the `redesign` branch, one change at a time, before `freeze-check`. Fix general behaviour, never one task's answer.

**Phase 2: compare with dev**
`freeze-check`, `gate-text`, `gate-setup`, `gate-answers`, `gate-audit`, `gate-coding`, `gate-readers`, then `gate-decision`. Change nothing in the build after `gate-text` freezes it.

**Phase 3: test working with helpers**
`trial-plan`, `trial-claude`, `trial-decision`, then `cross-routing`. Never run these during `gate-answers`. Do `build-boards` on a copy, only if `gate-decision` adopts.

**For every item**
- Claim it with `begin --from <id> --files <paths>`. First write down the result you expect and the check that would prove you wrong.
- Do small or linked work yourself. Give a helper a whole separate item with its own files and one check. Only you delegate.
- Send searches, log reading and other simple jobs to Haiku or Luna helpers. Keep judgement, build changes and the final answer on your own model. Use no other model for helpers until the owner approves one.
- The owner wants either assistant to be able to lead and to use the other as a helper, so that usage is balanced. `cross-routing` builds that.
- Wait for every helper you start. Reread its files and rerun its check before you accept them.
- Name the cause of a failure before retrying. If it returns, try a different check or record the item as inconclusive and move on. Then correct or skip whatever waits on it, with the reason.
- Set a token cap before each model run. At a usage limit, wait and resume under the same name. Never rerun a valid low score, and never change a limit in `rules.json`.
- Save a one-page report at `docs/harness-investigation/build/<id>.md`. Commit with `finish --commit`.
- Run long jobs in the background. Use at most four workers and start none with less than 3.5 GiB free.

**Git**
- If the PC has no Git identity, set `GIT_AUTHOR_NAME` and `GIT_COMMITTER_NAME` to `Claude`, and `GIT_AUTHOR_EMAIL` and `GIT_COMMITTER_EMAIL` to `claude@localhost.invalid`, in the same shell call as the commit.
- Change the build only in `private/redesign-build` on branch `redesign`.
- After each finished item, search the new commits for keys, sign-in tokens and private text. The repository is public. Then push `candidate`, and push `redesign` to `builds/redesign`. Use `git -c credential.https://github.com.username=jkind9 push` with `GCM_INTERACTIVE=never`, or the push waits on an account picker.

**Never without me**
- Install on a live home, edit `harness/`, switch this checkout's branch, merge to `main` or move a live board.
- Copy a sign-in, use root or my password, or weaken a check to get a pass.

**Stop** when nothing is ready. Then tell me in plain words: adopt or keep dev, and why. Give accuracy, tokens and style against dev with counts. Say what is still unproven, and name the one thing I should do next.
