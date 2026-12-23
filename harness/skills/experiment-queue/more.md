# Queue: less common cases

`T` is `node "$HOME/.claude/task-system/task.js"`.

**Helpers in the same session.** Give each helper `T next <id> --brief` for a different item. Each waits for its own `begin --from` before writing, and closes with `finish --item <id>`. To list another file it uses `files add <path> --task <id>`, with the number `begin` printed. For a short research task add `--compact`. For a read-only lookup, send a helper just the question and source paths, check its answer and record the result yourself.

**A particular model or worker.** `T queue add ... --model <label>` and claim with `begin --from <id> --model <label>`, or set `HARNESS_MODEL`. `--lane <worker>` gives an item to one named session. The ledger records the model asked for. Only the provider's receipt shows which one ran. Two independent items and a third with `--waits-on a:result,b:result` make a comparison.

**An item that compares two runs.** Add it with `--compares <first>,<second>`. Have the run write a small file with each side's inputs, settings, dropped cases, command and exit code, and close with `--compare <file>`. `finish` lists every difference between the sides. It refuses `adopted` until you remove each one or list it as intended. If you leave the file out, `finish` prints its form.

**Joining other runners.** Joining records the owner's decision. It cannot prove who is typing. Advice and proposals give no right to claim.

**The session running the queue ended,** and the owner says so: `T queue lane --replace <its lane in queue/LANE> --owner-confirmed`, then `T adopt <id> --ended <that session> --owner-confirmed` for its open task. To close its records without running the queue, adopt and finish them only.

**This session leaves the queue:** `T queue leave`.

**The owner cancels a running item:** `T queue skip <id> "<why>"`. The task holding it is told. Stop the job, then finish it `inconclusive` with the reason, or with the verdict of what was measured.

**Questions during a run.** `T queue lane --mode interactive` allows them. `--mode unattended` does not. An item that needs the owner's answer can finish `inconclusive`.

**Stage notes.** `T queue note "<stage>" "<update>"` for a timing or blocker that no `finish` records. `--append` adds to it, `--replace "<exact old text>"` corrects it and `--archive` retires it.

**Committing by hand.** Add named files only. Files `finish` lists as "also changed" belong to other work. Commit a rule or proposal change of yours on its own.

**Proposing to a queue another session runs.** Check `T queue status` and the related result. Then `T queue add "<title>" --id <id> --proposed --goal "..." --plan "..." --adopt-if "..."`. Leave out ideas that repeat a queued or finished item, and say why. Do not run experiments, take items or commit. The queue session decides.
