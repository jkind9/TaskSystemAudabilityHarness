# Which removed features stay out · keep-list

**Decision: all four groups stay out of the build.** The redesign is meant to be a small install, and nothing measured shows a need for them. The names are in the [inventory](review-inventory.md).

| Group | Removed | Decision |
|---|---:|---|
| Skill folders | 239 | Stay out |
| Agent definitions | 50 | Stay out |
| Command files | 83 | Stay out |
| Output style | 1 | Stays out unless `style-pilot` shows readers do better with it |

This says nothing about which ones you use, because no usage was measured. If you miss one, add it back by hand.

## Add one back

Run this in PowerShell from the harness repository. It fetches the last version that had everything, dev `c423e6b`, copies one example of each kind into your home folder and removes the old copy. Change the four names at the top and delete the lines you do not need.

```powershell
$skill = 'api-design'; $agent = 'planner'; $command = 'grill'; $style = 'plain-language'
$old = '../harness-old/harness'; $claude = "$env:USERPROFILE/.claude"; $codex = "$env:USERPROFILE/.codex"
git worktree add --detach ../harness-old c423e6b
node $old/tools/render.cjs
New-Item -ItemType Directory -Force $claude/skills, $claude/agents, $claude/commands, $claude/output-styles, $codex/agents, $codex/skills | Out-Null
Copy-Item -Recurse $old/skills/$skill $claude/skills/
Copy-Item -Recurse $old/skills/$skill $codex/skills/
Copy-Item $old/agents/$agent.md $claude/agents/
Copy-Item $old/generated/codex-agents/$agent.toml $codex/agents/
Copy-Item $old/commands/$command.md $claude/commands/
Copy-Item -Recurse $old/skills/source-command-$command $codex/skills/
Copy-Item $old/output-styles/$style.md $claude/output-styles/
git worktree remove --force ../harness-old
```

Claude reads `.claude`. Codex reads `.codex`, and gets a command as a skill named `source-command-<name>`. Codex has no output styles. Pick the style in Claude with `/config`.

Do this only after the redesign is installed. On today's install these folders are links into `harness/`, so copying would write into the live harness.

## Checks

- [check.cjs](../../../tools/redesign/9-add-back/check.cjs) installs build `b7b0d04` in a throwaway home, runs the instruction above as printed and asks the real Claude and Codex programs what they see. Seven things are looked for: a skill, an agent and a command in each assistant, and the style file.
- Seen before adding: 0 of 7. After adding: 7 of 7. After installing again: 7 of 7. After removing the harness: 7 of 7.
- The first run failed. Codex reads `.agents/skills` from the real Windows profile even when the home folder is changed, so it found the live copy. The instruction and the check now use `.codex/skills`.
- Not checked: whether each of the 239 skills still does its job without the harness files it may call. Only being found was tested.
- No model was used.

Task 206 · [Item](../../../task_list/queue/archive/keep-list.md) · [Owner delegation](../../../PROJECT_PLAN.md#decisions-the-owner-delegated)
