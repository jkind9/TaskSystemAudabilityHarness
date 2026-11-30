---
name: experiment-queue
description: "Run ordered jobs, audited handoffs and owner-steered research. Save owner holds, claim one job, verify and commit its result."
---

# Running a queue

Use `T` from the installed instructions. Keep the plan in `task_list/SESSION.md`. A single change uses an ordinary task.

The owner or dispatcher sets `T queue goal --goal "<objective>" --target "<run>" --done "<success test>"` and `T queue add "<job>" --id <id> --rank <n>` per job. Add `--waits-on <id>:result` for a committed result, or `--lane <worker>` for a named assignment. Save an owner hold with `T queue pause "<owner's words>"`. Show the saved order when asked. A separate owner chat steers workers and answers status questions. Workers run the experiments.

On the owner's go, release with `T queue release`. If this session also works the queue, release and claim the first authorized job in one shell call, claiming only after release succeeds. A worker reads `T next` after a restart or new steer and takes the next eligible job with `T begin --from <id> --files <inputs and outputs>`. Read the brief it prints. A second worker joins with `T queue lane` and claims its own job.

For an audited code change run `T finish --item <id> --verdict adopted --commit "<one line>" --run <program> <test arguments>` after editing. A pass writes the command, output, input hashes and ledger row and commits the named files. For a failure, read the saved log and fix the cause. For research use `T finish --item <id> --verdict measured --result <file> --checked "<command> -> <result>" --summary "<finding>" --commit "<one line>"`. A result-dependent job waits for the committed result and citation.

Record an owner reorder with `T queue rank <id> <n> --steer "<owner's words>"`, or cancellation with `T queue skip <id> "<reason>" --steer "<owner's words>"`. A cancelled worker stops its job and closes it `inconclusive` with the reason. `T queue status` shows changes since this session last checked. Use `--full` on restart. `T queue leave` releases only this worker's lane.
