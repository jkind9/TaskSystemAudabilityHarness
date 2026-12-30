# Research behind the smaller harness

**30 December 2026.** These are earlier studies. For the current design read [the shared workflow](../../workflow.md). For the tests that decide each claim read [the evaluation plan](../../evaluation.md). The [queue](../../../task_list/SESSION.md) holds the current order and owner holds.

Seven studies on 23 December 2026 tested ideas for a smaller harness. [PROJECT_PLAN.md](../../../PROJECT_PLAN.md) says what was decided. This page says where the evidence is.

| # | Question | What it found | Page |
|---|---|---|---|
| 1 | Can we tell a real change from luck? | With 15 different tasks run once per build, a paired test found 88% of simulated 30% token savings. | [Page](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/1-change-or-luck.md) |
| 2 | What makes a report quicker to act on? | Putting the decision first moved it 20 to 30 words earlier in four reports. Nobody has timed a reader. | [Page](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/2-plain-language.md) |
| 3 | Which code warning finds tangled code? | A 50-line warning missed 21 of 24 functions nested more than three levels deep. | [Page](3-code-structure.md) |
| 4 | What must a new session read after a crash? | Reading SESSION.md recovered a changed instruction that the takeover reply missed. | [Page](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/4-long-work.md) |
| 5 | Do evidence links open the right version? | Five of 85 did not. The patch fixed all five and kept the 74 correct ones. | [Page](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/5-checkable-records.md) |
| 6 | Does unclear work hold back what depends on it? | The stricter wait blocked all four inconclusive files. It missed a conflict marked measured. | [Page](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/6-changing-queue.md) |
| 7 | Can a saved list load as queue items? | The queue ran two agreed actions after one review failed. Voting lost 13 of 27 correct findings on one table. | [Page](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/7-ready-made-flows.md) |

The four changes worth keeping are in [patches/](patches/). They apply to commit `1c82b25`, the tip of branch `builds/next`. The [detailed plan](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/plan.md) they came from has been replaced by PROJECT_PLAN.md.

[The Conductor Method](The-Conductor-Method-v2.0.md) is a reference for one lead working with helpers. The [trial page](conductor-trial.md) says how this project will test it. It replaces the section added to plan.md on 26 December.

Most of these tests used scripts. Only study 7 ran new model workers, on one document.
