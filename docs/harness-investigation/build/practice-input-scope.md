# Prepare the two coding practice cases

Use `coding_grade.py render-practice <folder>` for [practice-again](../../../task_list/queue/practice-again.md).
The offline test recorded one load and one render each for `file_backup` and `etl_pipeline`.
The [full gate](../../../tools/redesign/gate/README.md) still uses `coding_grade.py render <folder>`.
Real rendering, isolation and launch readiness need [separate checks](../../../task_list/queue/practice-setup.md).

## Reproduction

At candidate `2fb0c3e2bd94bcbddf8723b13b8e63a9fa9a5123`, the original command selected every configured name.
The new command fell through to the grading path and failed to parse the fake template as JSON.
The [grader](../../../tools/discern/coding_grade.py) now checks the command and argument count before checking pins or loading a problem.
The pair comes from the [task brief](../../../task_list/queue/practice-input-scope.md). The calibration list covers more cases.

The [test](../../../tools/discern/test_practice_render.py) replaces the problem loader, renderer, environment, template and pin checks.
It compares every requested path with the expected list.
An unknown command, an extra selector and a missing folder each stop before those calls.
No benchmark input, credentials or model calls were needed.

Run `python -B tools/discern/test_practice_render.py -v` from the repository root.
The [task check](../../../task_list/checks/242.json) records the exit and individual results.
The lead assigned task 242 to `/root/render_scope` on gpt-6.2-sol at medium effort.
Independent reviewer `/root/py_check` on Astra at medium effort confirmed the three tests, grade dispatch and five invalid commands.
Adopt the selector for practice preparation. The live run stays on hold.
