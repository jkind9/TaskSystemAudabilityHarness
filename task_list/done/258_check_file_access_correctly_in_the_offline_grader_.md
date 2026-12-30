---
id: "258"
title: Check file access correctly in the offline grader probe
usage_receipt: ce1a3ebd95c238935e736c26bc593c8afd8379bc8a644f6660796f1cd7c3b7ac
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: grader-file-probe
files:
  - tools/discern/coding_grade.py
  - tools/discern/test_grader_file_probe.py
  - docs/harness-investigation/build/grader-file-probe.md
created: 2026-12-30
---
# Check file access correctly in the offline grader probe

## Goal

Can the reachability check distinguish a readable regular file from a protected one without inspecting private contents?

Adopt if: A readable dummy file cannot be reported blocked. All required controls and denied cases are classified correctly. A missing control or unexpected access fails the check. No actual worker clearance.

## Plan

1. Reproduce the false block with a readable dummy file. Compare to a readable directory, absent object and denied read. 2. Correct the research probe only, with no external network calls during tests. Preserve pinned grading, existing path protections and historical evidence. 3. Run python -B tools/discern/test_practice_render.py -v and the new isolated test. No model calls, installs or actual grading.

## Files

- docs/harness-investigation/build/grader-file-probe.md (+80 -0, 80 lines)
- tools/discern/coding_grade.py (+76 -10, 239 lines)
- tools/discern/test_grader_file_probe.py (+183 -0, 183 lines)

## Checked

- `python3 -B tools/discern/test_grader_file_probe.py in WSL Ubuntu as UID 1000 -> 16 of 16 passed, exit 0; python -B tools/discern/test_practice_render.py -v on Windows -> 3 of 3 passed, exit 0`
- verdict: adopted (adopt if: A readable dummy file cannot be reported blocked. All required controls and denied cases are classified correctly. A missing control or unexpected access fails the check. No actual worker clearance.); result docs/harness-investigation/build/grader-file-probe.md sha256 9ced442fc2f5; row in task_list/results.jsonl. Commit docs/harness-investigation/build/grader-file-probe.md with the work: an item that needs this result starts once it is committed
- cost: 8 min from begin to finish; Claude tokens priced as 1,502,199 input tokens (input ×1: 125; cache write ×1.25: 317,659, ×2: 0; cache read ×0.1: 5,847,253; output ×5: 104,055); 1 session
- tests the diff adds: tools/discern/test_grader_file_probe.py::test_readable_and_missing, tools/discern/test_grader_file_probe.py::test_real_denied_reads, tools/discern/test_grader_file_probe.py::test_half_open_folders, tools/discern/test_grader_file_probe.py::test_other_errors_are_named, tools/discern/test_grader_file_probe.py::test_sound_sandbox_passes, tools/discern/test_grader_file_probe.py::test_readable_file_is_not_blocked, tools/discern/test_grader_file_probe.py::test_readable_folder_is_not_blocked, tools/discern/test_grader_file_probe.py::test_link_to_a_readable_file_is_not_blocked, and 8 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.36 (was 0.58)
- dead code on added lines: not checked (vulture not installed)
- prose patterns: 0 in 1037 words
- repo structure, begin → now: code files 278 → 281; lines 37,816 → 38,346; median length 96; 90th percentile length 280 → 263; over 400 lines 16; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887; internal imports 417 → 420; import cycles 0; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (52 code files); most imported harness/task-system/tests/queue-fixture.js (by 35 files)
- also changed, not this task's: 5 files (not judged)

## Left over

The real check has not run: ~/.ssh is missing in Ubuntu, and uv and its managed Python are missing from ~/scbench. The check follows paths, not contents: a hard link to a protected file in a shown folder, a link inside a protected folder to a readable file, and a protected file mounted at another path would each still read as blocked.
