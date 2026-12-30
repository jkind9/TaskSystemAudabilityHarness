# Maintaining this repository

Notes for the owner. To install or remove the harness, see the [README](../README.md).

For the smaller release, follow the [project plan](../PROJECT_PLAN.md) and [evaluation guide](evaluation.md). Keep the core usable alone. Test optional orchestration and each specialist with separate examples. Validate the chosen combination on both clients in disposable homes before considering deployment.

## Where the harness lives

| Path | What it is |
|---|---|
| `harness/` | The development copy. Every harness change starts here. |
| `~/.agents/harness` | The installed copy (the live harness), wherever `~/.claude/task-system` links to. The install links `~/.claude` and `~/.codex` to it, so a change there reaches every running session at once. It is a git repository with no remote. |
| `harness-history.bundle` | The live harness's full git history, with tags `v1`, `v2` and `v2.1` |
| `~/.agents/harness-local.md` | Notes for one machine, loaded after the harness instructions. Not part of either copy, so deploys and reinstalls keep it. |

`harness/` is the tracked snapshot. A deployment to a separate installation refreshes `harness-history.bundle` with that installation's Git history.

## Branches

Three branches, one repository: [jkind9/TaskSystemAudabilityHarness](https://github.com/jkind9/TaskSystemAudabilityHarness). Commit with the owner's personal address, set per repository.

| Branch | Holds | Changes when |
|---|---|---|
| `main` | The published release | The owner approves a merge after dev has run in real sessions |
| `dev` | The harness in daily use | A fix is tested, or the owner approves the smaller core |
| `candidate` | The smaller harness in `harness/`, plus the plan, queue, evaluation tools and reports | Research work commits here |

1. Resolve the live folder from the target of `~/.claude/task-system` on each machine. Record its revision separately. Never edit the installed copy from candidate.
2. Test one harness change at a time in the [isolated copy](../PROJECT_PLAN.md#working-copy). Join several changes in a separate copy and check them together, then merge into `candidate`. Never change a commit under comparison.
3. Make a fix for the installed harness on `dev`, under that checkout's board. The owner controls adoption, live migration and merges to `main`.
4. Do not rewrite pushed commits. Reports and the board cite exact commit IDs. Retired branches live on as `archive/2026-12-30/<branch>` tags.
5. If a push fails, commit locally and carry on. The owner pushes with `git push origin candidate` from a normal terminal.
6. When dev is merged into `candidate`, leave out the step in `31590fa` that points CI's temp folder at its real path. It [hides a real fault](harness-investigation/build/ci-suite.md#a-real-project-can-meet-this-fault).

On 30 December 2026 `builds/redesign` (`019c080`) was folded into `candidate`. The grader keeps exact copies of dev `c423e6b`'s checks in `tools/discern/checks/`, so harness changes cannot alter the comparison.

To recover a removed study, run `git show 91d8576:<path>`.

## Change the harness

1. For the installed product, begin a task in the dev checkout with `task.js begin`, listing paths under `harness/`. For an experiment use the research procedure above.
2. Edit and test in `harness/`. Run the tests from that folder with `ECC_TASK_FLOW` unset; with it set to `lean`, `test_harness_invariants.js` fails on the gate's lean wording:

   ```bash
   cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js
   ```

   Two tests in `test_install_version.js` need the harness Git history and tags `v1` and `v2`. They run in a clone of `harness-history.bundle` and skip in the product worktree. CI and the separate-install deploy use that history.

3. Commit the tested change in dev. Record research decisions in [PROJECT_PLAN.md](../PROJECT_PLAN.md) on candidate.
4. For an authorised deployment, update the installed copy using the matching steps below.

## Deploy to the live harness

### In-place installation

If the assistants link into this repository's `harness/` folder, the checkout itself supplies the current hooks and CLI. Apply the tested change to `dev`, render it from `harness/` and refresh the install when profile settings changed. Verify `task.js queue --help` from the installed path and begin the next queue in a fresh session.

### Separate installation

Run these from the repository root after committing the change:

```bash
node tools/deploy-harness.cjs --check   # build and test only; the live harness is not touched
node tools/deploy-harness.cjs           # build, test, then deploy
```

The script updates a separate installation this way.

1. Refuses uncommitted changes under `harness/` here, or any uncommitted change in the live harness.
2. Finds the commit here whose `harness/` matches the live harness. If none does, the live harness was changed outside this repository, and the script refuses (next section).
3. Clones the live harness into a temporary folder, with its history, tags and line-ending setting. It applies the difference between that commit and `harness/` now, then checks the clone's files match `harness/`. Then it runs every harness test in the clone. If a test fails, it stops, and the live harness is unchanged.
4. Fast-forwards the live harness to the tested commit, runs `tools/render.cjs` there, and rewrites `harness-history.bundle` here.

Commit the refreshed `harness-history.bundle` with a separate-install deployment. The deployment keeps untracked runtime files in the installed copy, including `installation.json`, `state/`, `generated/` and `rules/default.rules`. The script's self-test is `node --test tools/deploy-harness-selftest.cjs`.

## If the live harness was changed directly

The deploy refuses until the change is brought here. With no undeployed changes in `harness/`, copy the live harness's last commit over `harness/`, review the difference, and commit it:

```bash
rm -rf harness && mkdir harness
git -C ~/.agents/harness archive HEAD | tar -x -C harness
git diff --stat -- harness
```

Uncommitted edits in the live harness have to be committed there first, or moved here by hand.

## Install from a separate copy

If `~/.claude/task-system` links into `harness/` in this repository, this repository is the live harness. Every saved edit then reaches running sessions before any test has run, and the deploy script refuses to run. To separate the two copies:

```bash
git clone harness-history.bundle "$HOME/.agents/harness"
cp harness/rules/default.rules "$HOME/.agents/harness/rules/"   # Codex approvals, if the file exists
cd "$HOME/.agents/harness" && node tools/install.cjs
```

The install moves the old links into a backup and links `~/.claude` and `~/.codex` to the new copy. If `harness/` has commits the bundle does not, run `node tools/deploy-harness.cjs` from this repository's top folder to bring the new copy up to date. From then on, edit `harness/` and deploy.

## Install an older version

The snapshot has no history, so it can only install the latest version. For another version, clone the bundle and install a tag:

```powershell
git clone harness-history.bundle harness-git
Set-Location harness-git
node tools/install.cjs --version v1
```

`--version` works from v2 on. v1's own installer does not know the option, so to come back from v1, run `git checkout main` and then `node tools/install.cjs`.

Codex keeps its command approvals in `rules/default.rules` inside the harness folder. Git does not track that file, so it is in neither the snapshot nor the bundle. Copy it across by hand when you move to another folder.

## Other records

- [PROJECT_PLAN.md](../PROJECT_PLAN.md) holds the current decisions, planned work and evidence. Update it first.
- `task_list/` holds this study's task records, including harness changes from task 15 on. Earlier harness changes are recorded in `harness/task_list/`.
- The bundle's history still holds the old `skills/synced` files, which have been untracked since harness task 25.
