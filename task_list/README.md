# Study task board

<!-- task.js board: start. begin, finish and adopt rewrite this section from the record folders; edits inside it are lost. -->
## Records (kept current by task.js)

In progress: none.

Finished, newest first (25 of 124 in done/):
- [149](done/149_combine_the_two_reviews_into_one_plan_and_build_th.md) Combine the two reviews into one plan and build the next queue (2026-12-23 10:17)
- [147](done/147_review_the_overnight_candidate_and_propose_the_nex.md) Review the overnight candidate and propose the next version (2026-12-23 09:43)
- [148](done/148_review_harness_candidate_and_propose_next_version.md) Review harness candidate and propose next version (2026-12-23 09:40)
- [146](done/146_report_what_improved_what_did_not_and_what_to_deci.md) Report: what improved, what did not, and what to decide (2026-12-23 05:45)
- [145](done/145_final_the_candidate_also_works_on_claude.md) Final: the candidate also works on Claude (2026-12-23 05:43)
- [144](done/144_final_candidate_against_fixed_dev_and_no_harness.md) Final: candidate against fixed dev and no harness (2026-12-23 05:33)
- [143](done/143_candidate_close_coding_items_without_wasted_calls.md) Candidate: close coding items without wasted calls (2026-12-23 03:14)
- [142](done/142_screen_code_quality_on_public_coding_tasks.md) Screen: code quality on public coding tasks (2026-12-23 02:48)
- [141](done/141_screen_do_the_new_checks_earn_their_tokens.md) Screen: do the new checks earn their tokens? (2026-12-23 01:59)
- [140](done/140_candidate_7_simpler_structure.md) Candidate 7: simpler structure (2026-12-23 00:58)
- [139](done/139_candidate_6_closing_reports_a_reader_can_use.md) Candidate 6: closing reports a reader can use (2026-12-23 00:55)
- [138](done/138_candidate_5_a_receipt_for_comparisons.md) Candidate 5: a receipt for comparisons (2026-12-23 00:51)
- [137](done/137_candidate_4_one_independent_check_before_closing.md) Candidate 4: one independent check before closing (2026-12-23 00:48)
- [136](done/136_screen_is_the_lean_candidate_cheaper_without_being.md) Screen: is the lean candidate cheaper without being worse? (2026-12-23 00:41)
- [135](done/135_candidate_3_shorter_instructions.md) Candidate 3: shorter instructions (2026-12-22 23:47)
- [134](done/134_candidate_2_fewer_board_commands_per_item.md) Candidate 2: fewer board commands per item (2026-12-22 23:43)
- [133](done/133_candidate_1_fix_the_known_faults.md) Candidate 1: fix the known faults (2026-12-22 23:36)
- [132](done/132_bench_add_public_coding_tasks_to_the_same_runner.md) Bench: add public coding tasks to the same runner (2026-12-22 23:32)
- [131](done/131_bench_score_plain_english_with_a_blind_reader.md) Bench: score plain English with a blind reader (2026-12-22 23:26)
- [130](done/130_bench_score_auditability_from_saved_runs.md) Bench: score auditability from saved runs (2026-12-22 23:24)
- [129](done/129_bench_compare_three_set_ups_in_one_long_run_under_.md) Bench: compare three set-ups in one long run, under a token cap (2026-12-22 23:22)
- [128](done/128_test_the_discern_benchmark_on_superpowers_plain_co.md) Test the DISCERN benchmark on Superpowers, plain Codex and our build with queued tasks (2026-12-22 22:24)
- [127](done/127_build_a_quick_and_a_long_discern_run_with_isolated.md) Build a quick and a long DISCERN run with isolated workers (2026-12-22 11:55)
- [125](done/125_choose_an_existing_public_benchmark_to_replace_ful.md) Choose an existing public benchmark to replace FULL and try it briefly (2026-12-21 23:40)
- [126](done/126_rebuild_the_dashboard_around_the_21_december_decis.md) Rebuild the dashboard around the 21 December decision rule and prove it on dummy data (2026-12-21 23:24)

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
