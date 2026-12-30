# One workflow for different projects

**Design to test, 30 December 2026.** The task board already records work. The shared orchestration method and specialist integration below are proposals. [The plan](../PROJECT_PLAN.md) separates them from the frozen comparison.

## A. Keep everyday work small

Answer a question directly. For a small change, reproduce the problem, make the change and run its check. Follow the installed file rules. Open a record for work that needs tracing or handover. Use a queue for dependencies, priorities or unattended work. A queue can have one worker.

Keep one record per piece of work. The board owns claims, file scope, dependencies, holds and history. Generate the summary from those records. If a summary is stale, say so and reconstruct it from the records before dispatch. Never infer that an absent entry means a file is free.

## B. Coordinate work when it helps

One lead owns the user conversation, decisions, shared interfaces and final result. The lead can be Claude Code or Codex. The method must still work with a single model.

1. **Agree the outcome.** Keep the user's words where meaning matters. State what must stay unchanged, what would show a failure and who can decide. Ask only when an unresolved choice affects the result or authority to act.
2. **Split by decision.** Separate parts the user could accept independently. Name the inputs and the shared files, units or interfaces. Assign one writer per file. Reserve shared resources such as a build machine for one job at a time.
3. **Choose the cheapest useful check.** Reproduce the bug or preview a design before an expensive build. Include a failure case. Establish a working example before repeating it at scale.
4. **Assign only independent work.** Keep small or tightly linked edits with the lead. Give each helper one ready item. Confirm its claim before editing. Isolate concurrent builds from half-written changes. A worker with read-only access can return findings or a patch.
5. **Check the result.** Inspect the change and rerun the relevant check. Use an independent reviewer for consequential judgement. Record dissent and the evidence that settles it. Test the combined change through the user's normal entry point.
6. **Continue from evidence.** A failed check holds dependent work. Keep unrelated jobs moving. Diagnose before retrying. When the same fault returns, change the test or approach. Save an unresolved result honestly.
7. **Hand over.** Give the next lead the current goal, protected decisions, open claims, last verified revision, outstanding checks and next useful action. Link details. Verify current files and running jobs before resuming. Follow the board's takeover rules.

**Changing direction mid-task.** Record the new instruction once. Identify which decisions it changes. Pause affected workers, update their briefs and keep unaffected approvals. If the work exists and only the evidence is missing, obtain the evidence first. A separate request gets its own record under the working rules.

### How the lead selects a model

First respect the user's choice, privacy limits, authorised providers and spend. Check which tools, files and media each available model can access. Then choose among capable options using measured success on similar jobs, remaining allowance, time and total cost including retries. Prefer the simpler route on a tie. Never assume another provider is available.

| Job | What the model needs | When to keep it with the lead |
|---|---|---|
| Lead | Current decisions, integration tools and room for the full task | Always keep one accountable lead |
| Research | Access to the relevant sources and ability to cite them | A quick local lookup is enough |
| Implementation | A bounded change, permitted files and a runnable check | Shared interfaces are still changing |
| Review | A fresh view and access to the evidence in its original medium | An independent executable check already settles the question |
| Recovery | Latest accepted work, pending decision and relevant tools | The current session can safely resume |

- **Solo** keeps the job with the lead. **Parallel** permits independent assignments. **Review** requests a fresh check. **Challenge** tests the strongest objection before a costly choice. These describe behaviour to test. They are not new CLI flags.
- Use the host's authorised delegation mechanism. The board can describe the requested model and lane. It cannot prove a model ran. Save the job handle and actual provider, model, effort and usage from the host. Mark unknown fields explicitly.
- At a limit, first check whether a worker is still running. Preserve its draft and claim. Reassign only waiting or safely released work within the user's permissions. If a required pairing is unavailable, report it and continue independent work. Never silently change provider.
- Keep the fixed-model benchmark separate from routing tests. A project may choose a different pairing from the approved research models.

### What a worker needs

Give the worker its item ID, one outcome, relevant inputs, files it owns, protected work, check and stopping condition. Return changed paths, command, observed result, evidence location, gaps and next integration step. Link the long log. Resume the same worker for a local correction when safe.

A brief can be prepared, sent, claimed or returned. A returned change can pass its local test and still need integration. Record user approval only for the part and version the user saw. These distinctions belong in the existing evidence and summary. Add a field only if a test shows it is needed.

## C. Add a specialist skill

A skill defines the parts, domain tools, observations and decisions that require a person. B supplies the lead, dispatch, routing, recovery and handover. A stores the work. Keep the specialist checklist linked to task IDs. Avoid a second owner list or scheduler.

| Shared decision | Prompt-to-game | Ordinary software change |
|---|---|---|
| What must stay fixed? | Keep the accepted glow and river crossing | Keep the existing export format |
| What can run separately? | Draw banks and improve coals | Fix parsing and update a preview against an agreed interface |
| What is cheap to reject? | A bank sketch before rebuilding terrain | One failing input before rebuilding the app |
| What must work together? | Play the crossing and inspect the fire in rain | Import, edit, save, reopen and compare |
| What needs a person? | Whether movement feels right | Whether a disputed interaction suits the user |
| What happens after a change? | Recapture affected views and retain unrelated approvals | Rerun affected checks and retain unrelated decisions |

**Worked example.** In ForestGame, one lead sent the river, coals and documentation to separate workers. The next lead had a smaller context window. Short area guides and runnable capture tools made the transfer practical. The workers still left Unreal checks for the lead. A game skill can supply scene checks and screenshots. An export skill would supply files and round-trip comparisons. Neither needs its own routing rules.

The project examples inform the [evaluation cases](evaluation.md). Public tests should use invented fixtures that reproduce the decisions without copying private conversations, assets or paths.
