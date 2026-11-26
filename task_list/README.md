# Study task board

<!-- task.js board: start. begin, finish and adopt rewrite this section from the record folders; edits inside it are lost. -->
## Records (kept current by task.js)

In progress: none.

Finished, newest first (25 of 33 in done/):
- [47](done/47_plan_step_1_serial_queue_fixes_and_the_study_5_reg.md) Plan step 1: serial queue fixes and the Study 5 regrade (2026-11-26 10:58)
- [46](done/46_final_plan_for_review_one_session_page_orchestrato.md) Final plan for review: one session page, orchestrator with helpers, fixes first (2026-11-26 09:53)
- [45](done/45_study_5_report_at_the_repository_root.md) Study 5 report at the repository root (2026-11-26 00:42)
- [44](done/44_readable_session_page_points_per_item_plain_steer_.md) Readable session page: points per item, plain steer summaries, rules on the page (2026-11-25 22:36)
- [43](done/43_session_page_retest_how_well_it_tracks_the_project.md) Session page retest: how well it tracks the project, and re-seeding a fresh session (2026-11-25 22:18)
- [42](done/42_planning_state_and_one_session_page.md) Planning state and one session page (2026-11-25 18:03)
- [41](done/41_study_5_runs_coding_arms_and_report.md) Study 5: runs, coding arms and report (2026-11-25 17:56)
- [40](done/40_notes_file_on_the_queue_page.md) Notes file on the queue page (2026-11-25 17:50)
- [39](done/39_study_5_coding_check.md) Study 5: coding check (2026-11-25 17:48)
- [38](done/38_study_5_runner_protocol_option_whole_run_scorer_an.md) Study 5: runner protocol option, whole-run scorer and measurement tools (2026-11-25 17:33)
- [37](done/37_study_5_compact_queue_brief.md) Study 5: compact queue brief (2026-11-25 17:22)
- [36](done/36_parallel_queue_items_in_one_session.md) Parallel queue items in one session (2026-11-25 14:47)
- [35](done/35_study_graders_failed_references_stop_the_grade_eve.md) Study graders: failed references stop the grade, every attempt audited, steering rubric fixed, archives re-graded (audit fix 8) (2026-11-25 14:34)
- [34](done/34_queue_crash_safety_one_change_per_item_at_a_time_a.md) Queue crash safety, one change per item at a time, and the lane (audit fixes 4-6) (2026-11-25 14:17)
- [33](done/33_queue_readiness_rule_and_committed_evidence_before.md) Queue readiness rule and committed evidence before release (audit fixes 2 and 3) (2026-11-25 14:04)
- [32](done/32_queue_end_goal_launch_check_and_handover_audit_fix.md) Queue end goal, launch check and handover (audit fixes 1 and 7) (2026-11-25 13:58)
- [30](done/30_queue_review_fixes_finish_lists_only_its_own_files.md) Queue review fixes: finish lists only its own files, no self-accepted proposals, no brief while proposals wait, dependencies that need a result (2026-11-25 11:09)
- [29](done/29_queue_integrity_one_claim_per_item_finish_closes_o.md) Queue integrity: one claim per item, finish closes only its own item, a retried finish adds no second row, adopt moves the claim (2026-11-25 11:02)
- [28](done/28_queue_steering_by_message_proposals_from_a_paralle.md) Queue steering by message: proposals from a parallel session, re-ranking, questions; trial compaction against a fresh worker per item (2026-11-25 10:57)
- [27](done/27_queue_sessions_never_wait_on_the_owner_for_an_answ.md) Queue sessions never wait on the owner for an answer (2026-11-25 08:41)
- [26](done/26_merge_every_harness_branch_into_a_dev_branch_and_t.md) Merge every harness branch into a dev branch and test it (2026-11-25 08:33)
- [24](done/24_verify_and_fix_the_seven_harness_audit_findings.md) Verify and fix the seven harness audit findings (2026-11-24 19:01)
- [25](done/25_leave_records_git_ignores_off_the_board_page.md) Leave records git ignores off the board page (2026-11-24 18:50)
- [23](done/23_audit_the_shared_harness_and_fix_confirmed_regress.md) Audit the shared harness and fix confirmed regressions (2026-11-24 18:03)
- [22](done/22_split_the_board_page_s_two_long_functions_under_th.md) Split the board page's two long functions under the complexity limit (2026-11-24 17:19)

Also on the board: 2 in archive/, 4 in closed/, 1 in open/ waiting, 7 in pending_review/.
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
