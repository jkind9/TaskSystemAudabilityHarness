# Study task board

<!-- task.js board: start. begin, finish and adopt rewrite this section from the record folders; edits inside it are lost. -->
## Records (kept current by task.js)

In progress:
- [166](open/166_round_2_finish_the_four_coding_sessions.md) Round 2: finish the four coding sessions (session c5624bcd, begun 2026-12-23 13:23)

Finished, newest first (25 of 141 in done/):
- [167](done/167_prepare_the_harness_redesign_research.md) Prepare the harness redesign research (2026-12-23 13:51)
- [165](done/165_round_2_try_a_separate_reviewer_on_saved_answers.md) Round 2: try a separate reviewer on saved answers (2026-12-23 13:23)
- [164](done/164_round_2_keep_the_tool_s_report_lines_as_they_are.md) Round 2: keep the tool's report lines as they are (2026-12-23 13:07)
- [163](done/163_round_2_score_the_ten_live_reports_with_the_model_.md) Round 2: score the ten live reports with the model reader (2026-12-23 13:04)
- [162](done/162_trial_a_separate_reviewer_on_saved_answers.md) Trial: a separate reviewer on saved answers (2026-12-23 13:01)
- [161](done/161_final_score_the_reports_and_prepare_the_owner_s_si.md) Final: score the reports and prepare the owner's six (2026-12-23 13:01)
- [160](done/160_final_two_unseen_coding_problems_three_set_ups.md) Final: two unseen coding problems, three set-ups (2026-12-23 13:00)
- [159](done/159_final_three_queues_of_unseen_analysis_four_set_ups.md) Final: three queues of unseen analysis, four set-ups (2026-12-23 12:27)
- [158](done/158_final_set_up_unseen_tasks_and_coding_problems.md) Final set-up: unseen tasks and coding problems (2026-12-23 11:15)
- [157](done/157_freeze_the_build_and_check_it_on_claude.md) Freeze the build and check it on Claude (2026-12-23 11:09)
- [156](done/156_change_5_ask_whether_each_result_can_be_relied_on.md) Change 5: ask whether each result can be relied on (2026-12-23 11:03)
- [155](done/155_change_4_remove_old_commands_that_no_board_uses.md) Change 4: remove old commands that no board uses (2026-12-23 10:42)
- [154](done/154_change_3_fewer_steps.md) Change 3: fewer steps (2026-12-23 10:41)
- [153](done/153_change_2_evidence_lines_written_by_the_tool.md) Change 2: evidence lines written by the tool (2026-12-23 10:37)
- [152](done/152_change_1_attempt_2_the_report_warns_but_never_vouc.md) Change 1, attempt 2: the report warns but never vouches (2026-12-23 10:34)
- [151](done/151_change_1_a_closing_report_built_from_the_records.md) Change 1: a closing report built from the records (2026-12-23 10:30)
- [150](done/150_bench_ask_open_questions_audit_single_tasks_and_co.md) Bench: ask open questions, audit single tasks and count timed-out sessions (2026-12-23 10:21)
- [149](done/149_combine_the_two_reviews_into_one_plan_and_build_th.md) Combine the two reviews into one plan and build the next queue (2026-12-23 10:17)
- [147](done/147_review_the_overnight_candidate_and_propose_the_nex.md) Review the overnight candidate and propose the next version (2026-12-23 09:43)
- [148](done/148_review_harness_candidate_and_propose_next_version.md) Review harness candidate and propose next version (2026-12-23 09:40)
- [146](done/146_report_what_improved_what_did_not_and_what_to_deci.md) Report: what improved, what did not, and what to decide (2026-12-23 05:45)
- [145](done/145_final_the_candidate_also_works_on_claude.md) Final: the candidate also works on Claude (2026-12-23 05:43)
- [144](done/144_final_candidate_against_fixed_dev_and_no_harness.md) Final: candidate against fixed dev and no harness (2026-12-23 05:33)
- [143](done/143_candidate_close_coding_items_without_wasted_calls.md) Candidate: close coding items without wasted calls (2026-12-23 03:14)
- [142](done/142_screen_code_quality_on_public_coding_tasks.md) Screen: code quality on public coding tasks (2026-12-23 02:48)

Also on the board: 2 in archive/, 4 in closed/, 1 in open/ waiting, 7 in pending_review/, 7 in queue/.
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
