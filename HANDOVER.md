# Handover, 27 December 2026

## Work on the branch `candidate`

GitHub opens on `main`. That is the old published version, and no current work is there.

| Branch | What it is for |
|---|---|
| **`candidate`** | **All current work: the queue, the plan, the test tools and the reports. Commit here.** |
| `builds/redesign` | The smaller build being tested, now at `2f06f5c`. Change it only in a separate copy at `private/redesign-build`, where the local branch is called `redesign`. |
| `dev` | The build it is compared with, `c423e6b`. Do not change it. |
| `main` | The published version, `0c3e9d1`. Only the owner merges here. |

## Where things stand

The question is still open: adopt the smaller build, or keep `dev`. Nothing is running and no item is claimed, so any one PC can carry on. Run the queue on one PC at a time.

- **Accuracy so far.** Mean score 2.44 of 3 against dev's 2.11 on nine tasks. Leaving out the one pair where dev ran out of time, both scored 2.38.
- **Tokens so far.** 0.87 times dev's over eight pairs, but cheaper in only four of them. No saving is proven.
- **Since then** the build gained five fixes for waste and faults found in those runs. Their effect is not measured yet. The usage limit stopped that run before it began.
- **Coding** can now be graded without Docker. One fault made the build stop after the first of two jobs. It is fixed, and `practice-again` must confirm it.

Each finished item has a page in [docs/harness-investigation/build/](docs/harness-investigation/build/). Start with [early-look](docs/harness-investigation/build/early-look.md).

## What to do next

1. `codex-lead-bug` · find out why Codex could not run the queue. See below.
2. `practice-again` · repeat the practice coding run.
3. `second-look-2` · measure tokens and accuracy after the fixes.
4. `freeze-check`, then the comparison with dev.

`trial-plan` can be done at any time without a model. Its runner, [trial.cjs](tools/redesign/8-conductor/trial.cjs), is a first draft that loads but has never been run.

## Open problem: Codex as the lead

**The owner reports that Astra, a Codex model, could not run an orchestration queue. It was apparently blocked by the environment's approval restrictions.** Nobody has reproduced this yet, and the exact message is not recorded. The cause could be Codex's own approval or sandbox settings, our hooks or our task command.

One clue: a session that looks like Codex by its ID, `01a2b787`, wrote a note on this board at 12:45 on 27 December. So at least one queue command got through.

**Codex has never been tested as a lead that hands work to others.** What the records do show:

| Tested | Result |
|---|---|
| Codex runs a queue alone, on GPT-6 Luna ([task 76](task_list/done/76_queue_runs_on_the_fixed_candidate.md), 6 December) | Worked in part. In three runs all 10 results were reproduced, saved and cited, but only 5 of 12 owner controls held in each. |
| Two Codex workers share one board (December comparison) | Ran, but a test script started both workers. No Codex session led. |
| A lead gives each item to a fresh helper (November, study 3) | Claude Code only. |
| Astra, or any Codex model except Luna, on a queue | No record. |

**Those tests could not have shown this block.** They started Codex with approvals switched off (`approvalPolicy: 'never'`). To reproduce it, use the approval settings a normal Codex session has.

If you are a Codex session and get blocked, copy the refusal word for word into the `codex-lead-bug` report, with the command and your approval and sandbox settings. Do not loosen approvals on a live profile without the owner.

**What the owner wants:** Claude Code and Codex must each be able to lead, and use the other as a helper. Work should go to the most suitable model and be spread so that neither runs out of usage. This is the item `cross-routing`. Until it is done, the only approved helper models are Claude Haiku 5.5 and GPT-6 Luna.

## Start on another PC

You need Git, Node.js 22 or later and Python 3.11 or later. Use a new folder. If an assistant on that PC already uses a checkout of this repository, leave that one alone, because switching its branch changes the live tools.

```powershell
git clone --branch candidate https://github.com/jkind9/TaskSystemAudabilityHarness.git harness-work
cd harness-work
git clone --branch builds/redesign https://github.com/jkind9/TaskSystemAudabilityHarness.git private/redesign-build
git -C private/redesign-build switch -c redesign
git -C private/redesign-build worktree add --detach ../redesign-start 1c82b25
node harness/task-system/task.js queue status --full
```

Nothing has to be installed for the queue commands. Run them from the checkout as shown, so you use this version even if another one is installed.

Then paste the [start prompt](docs/harness-investigation/redesign/orchestrator.md) into Claude Code or Codex.

## What did not travel

`private/` is not on GitHub, because the repository is public. These stay on the PC that ran them:

| Left behind | Do you need it? |
|---|---|
| The benchmark, its inputs and the Windows container | Only for model runs. Rebuild it with [these steps](tools/discern/README.md#setting-up). Windows only. |
| The coding grader in WSL | Only for coding. Rebuild it with [these steps](tools/discern/README.md#coding). |
| The four trial versions | Run `node tools/redesign/8-conductor/versions.cjs make 2f06f5c`. It gives the same commits. |
| Raw logs and model replies | No. The reports give the figures and the hash of each file. |

## Traps already met

- `finish --commit` checks the commit message exactly. Do not add a Git hook that changes it.
- Do not list files under `private/` when you claim an item. `finish` cannot commit them.
- `finish` refuses once if `--checked` names no command it knows. Read the message before you repeat it.
- Do not pipe `begin` into `head`. It cuts the command off half-way.
- Set the coding cap to 100 million tokens before the freeze. The 55 million in the guide is too low.
- Before each push, search the new commits for keys, sign-in tokens and private text.
