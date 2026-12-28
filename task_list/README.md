# Study task board

<!-- task.js board: start. begin, finish and adopt rewrite this section from the record folders; edits inside it are lost. -->
## Records (kept current by task.js)

In progress:
- [100](open/100_document_the_before_and_after_and_consolidate_bran.md) Document the before and after and consolidate branches (session 01a22c43, begun 2026-11-30 21:55)
- [98](open/98_run_the_four_way_gpt_comparison.md) Run the four-way GPT comparison (session 01a22c43, begun 2026-11-30 21:03)

Finished, newest first (25 of 84 in done/):
- [111](done/111_stop_begin_and_finish_reading_unchanged_git_lfs_fi.md) Stop begin and finish reading unchanged Git LFS files (2026-12-28 09:34)
- [110](done/110_run_the_two_live_deployment_benchmarks.md) Run the two live deployment benchmarks (2026-12-05)
- [109](done/109_verify_the_unattended_fyld_benchmark_setup.md) Verify the unattended Fyld benchmark setup (2026-12-05)
- [108](done/108_measure_four_current_harness_profiles_on_gpt_luna.md) Measure four current harness profiles on GPT Luna (2026-12-05)
- [107](done/107_measure_the_current_coding_workflow_and_replay_the.md) Measure the current coding workflow and replay the public benchmark (2026-12-05)
- [106](done/106_make_the_final_deployment_decision_on_two_benchmar.md) Make the final deployment decision on two benchmarks (2026-12-05)
- [105](done/105_repair_the_runner_and_resume_eligible_december_tri.md) Repair the runner and resume eligible December trials (2026-12-04)
- [104](done/104_write_the_morning_comparison_and_fyld_issue_list.md) Write the morning comparison and FYLD issue list (2026-12-04)
- [103](done/103_freeze_four_profiles_and_verify_overnight_readines.md) Freeze four profiles and verify overnight readiness (2026-12-04)
- [102](done/102_prepare_the_smallest_candidate_patches_and_focused.md) Prepare the smallest candidate patches and focused checks (2026-12-04)
- [101](done/101_inventory_the_deployed_behavior_and_candidate_inpu.md) Inventory the deployed behavior and candidate inputs (2026-12-04)
- [99](done/99_build_and_verify_the_merge_candidate.md) Build and verify the merge candidate (2026-11-30 21:54)
- [97](done/97_remove_verified_redundant_study_data.md) Remove verified redundant study data (2026-11-30 21:12)
- [92](done/92_select_daily_and_long_session_defaults.md) Select daily and long-session defaults (2026-11-30 16:35)
- [86](done/86_grade_quality_independently_for_every_setup.md) Grade quality independently for every setup (2026-11-30 16:35)
- [96](done/96_test_five_token_savings_on_the_fyld_hybrid_against.md) Test five token savings on the Fyld hybrid against GPT baselines (2026-11-30 16:34)
- [91](done/91_repeat_the_deciding_comparison_in_reverse_order.md) Repeat the deciding comparison in reverse order (2026-11-30 16:34)
- [94](done/94_test_a_superpowers_hybrid_on_the_owner_steered_res.md) Test a Superpowers hybrid on the owner-steered research queue (2026-11-30 11:35)
- [95](done/95_count_shared_token_usage_once_in_harness_totals.md) Count shared token usage once in harness totals (2026-11-30 11:17)
- [93](done/93_render_the_queue_as_a_time_and_worker_flow_map.md) Render the queue as a time and worker flow map (2026-11-30 10:16)
- [90](done/90_carry_the_kept_assignment_changes_to_the_three_job.md) Carry the kept assignment changes to the three-job coding queue (2026-11-30 09:52)
- [89](done/89_check_whether_a_windows_safe_commit_removes_the_co.md) Check whether a Windows-safe commit removes the commit retries (2026-11-30 09:32)
- [88](done/88_close_on_the_first_passing_check.md) Close on the first passing check (2026-11-30 09:32)
- [87](done/87_supply_the_exact_scoped_claim_in_the_assignment.md) Supply the exact scoped claim in the assignment (2026-11-30 09:32)
- [85](done/85_compare_unchanged_superpowers_with_the_current_can.md) Compare unchanged Superpowers with the current candidate on the three-job coding queue (2026-11-30 09:22)

Also on the board: 2 in archive/, 4 in closed/, 1 in open/ waiting, 7 in pending_review/, 15 in queue/.
<!-- task.js board: end -->

This board tracks preparation, running and analysis of the harness study. Each record names its code scope, verification and receipts. State is recorded in frontmatter and in the containing folder: `open`, `pending_review`, `closed` or `archive`.

## Sequence

Work these in order. `node C:/Users/jkind/.claude/task-system/task.js ready --next` reads this table (ids in bold; struck-through ids are not worked directly).

| Order | Task | Depends on | Who can do it |
|---|---|---|---|
| — | ~~**00**~~ — [Measure the shared harness (Study 1)](pending_review/00_harness_experiments.md) | — | done; owner review |
| — | ~~**01**~~ — [Compare stock, task-only and full (Study 2 parent)](open/01_compare_stock_task_only_and_full.md) | — | parent record; work happens in 02–06 |
| — | ~~**02**~~ — [Build the isolated pilot runner](pending_review/02_build_the_isolated_pilot_runner.md) | — | done 2026-10-12 (pending_review: no git repo) |
| 2 | ~~**03**~~ — [Build and calibrate the two pilot tasks](pending_review/03_build_and_calibrate_the_two_pilot_tasks.md) | — | done 2026-10-12 (pending_review: no git repo to checkpoint) |
| — | ~~**04**~~ — [Define the value measures and blind review](pending_review/04_define_the_value_measures_and_blind_review.md) | — | done 2026-10-12 (pending_review: no git repo) |
| — | ~~**05**~~ — [Run the pilot](pending_review/05_run_the_pilot.md) | 02, 03, 04 | done 2026-10-12; isolation leak found, see FINDINGS.md |
| — | ~~**06**~~ — [Analyse the pilot and size Study 2](pending_review/06_analyse_the_pilot_and_size_study_2.md) | 05 | done 2026-10-12; owner approved the resized study 2026-10-13 |
| — | ~~**09**~~ — [Lean setup and new measures in the tooling](closed/09_add_the_lean_setup_and_new_measures_to_the_study_2.md) | — | done 2026-10-13 |
| — | ~~**10**~~ — [Choose and calibrate the six tasks](closed/10_choose_and_calibrate_the_six_tasks_for_the_resized.md) | 09 | done 2026-10-13 |
| — | ~~**11**~~ — [Run the resized Study 2](pending_review/11_run_the_resized_study_2_stock_and_lean_on_six_task.md) | 10 | done 2026-10-13; owner decision on the full reference runs |
| — | ~~**12**~~ — [Analyse the resized study and decide](closed/12_analyse_the_resized_study_2_and_decide_on_the_lean.md) | 11 | done 2026-10-13: lean meets the rule; owner chose to release it as harness v2 |
| — | ~~**13**~~ — [Update FINDINGS with the lean harness as built](closed/13_update_findings_with_the_lean_harness_as_built_bef.md) | 12 | done 2026-10-13; harness versioning continues in the harness board (tasks 20-23) |

**Source of truth:** [../FINDINGS.md](../FINDINGS.md) holds the current findings, research and proposed lean harness (owner, 2026-10-12). Update it first when results change.

## Handing work between Claude and GPT

The work moves between two assistants. Either one must be able to pick it up cold from this folder alone.

1. **Starting:** run `task.js list` from the study root. If a task is `in_progress`, continue it; otherwise run `task.js ready --next` and `task.js start <id>`. Read that task's **Current state** section first: it holds the exact next action, the last test run and its result, and any open decisions.
2. **While working:** only one task is `in_progress`. Add any new file to that task's `files:` list before writing it. Never edit or delete evidence from an attempted pilot run; a failed run is data.
3. **Stopping (every session, even mid-task):** rewrite the task's **Current state** section so it stands alone:
   - `- Last test: <command> -> exit <n>` (or `none run`)
   - `- Next action: <one concrete step a newcomer can do without asking>`
   - `- Open decisions: <questions for the owner, or none>`
   - `- Handoff note: <anything surprising, who worked last (Claude/GPT), date>`
4. **Owner decisions** go in the task under `## Clarifications` with the date. Do not decide an open owner question yourself; leave it in Open decisions and work on something not blocked by it.
5. **Budget:** the pilot may spend at most about 25M total tokens across all model sessions, including reviewer calls. The runner keeps the running total in `follow-up/study-002/results/budget.json`. Check it before launching any paid session.

## Tools

Use `node C:/Users/jkind/.claude/task-system/task.js list` and `lint` from the study root to inspect this board. Move records through the CLI so folder and frontmatter agree. The [study README](../README.md) explains Study 1's design and results; [follow-up/README.md](../follow-up/README.md) explains why Study 2 exists.

The study folder has no outer Git repository. Each experiment repository has its own frozen baseline commit. The shared harness source lives at `C:/Users/jkind/.agents/harness` (its own Git repository); the pilot copies it per run and never edits it.
