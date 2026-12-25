# Task records

Run these commands from the project folder. Replace the example paths and checks
with the ones you used.

    node "$HOME/.claude/task-system/task.js" begin "Fix the file scan" --files scan.js,test_scan.js --goal "Include empty files." --plan "Add a test. Fix the scan."
    node "$HOME/.claude/task-system/task.js" finish --checked "node test_scan.js -> 3 passed" --left "none"

Use `task.js files add <path>` if the work grows.
Use `task.js queue --help` when one task depends on another.
Keep personal notes outside the section that the task command updates.
