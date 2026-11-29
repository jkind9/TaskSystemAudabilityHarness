Unspecified:

- **Exit codes and error handling.** The spec names no error or exit codes, so no test checks return codes, and none checks behaviour for invalid input (bad YAML, bad `--now`, unknown `kind`, bad weekday names, missing schedule file, missing `--mount`).
- **Fractional or negative `--duration`.** The spec says "hours" but does not say whether `0.5` or negative values are accepted. I only use whole numbers.
- **Several triggers in one window.** If a daily or weekly job has more than one trigger in the window (for example a daily job with duration 24 or more), the spec does not say whether it emits one `JOB_ELIGIBLE` or one per trigger. I only use windows that contain at most one trigger for each job.
- **`jobs_total` with disabled jobs.** The spec does not say whether disabled jobs are counted. I only assert `jobs_total` on schedules where every job is enabled.
- **Id ordering.** "Ascending" is not defined for mixed case, digits or natural sort (`job-10` vs `job-2`). I only use lowercase ids that sort the same under every reading.
- **File ordering.** Plain string comparison and path-component comparison can disagree (`b.txt` vs `b/c.txt`). I only use file sets where both give the same order.
- **Character classes.** Ranges (`[a-z]`), negation (`[!x]`, `[^x]`) and escaping are not specified. I only use explicit lists such as `[ab]`.
- **Pattern edge cases.** Not specified: whether a pattern can match a directory entry, whether `tmp/**` matches the bare folder, hidden files (dotfiles), symlinks, and empty directories.
- **Optional keys.** The spec does not mark `exclude` or `destination` as optional, so I always supply both. I never supply `tags`.
- **`now_local` for non-UTC zones.** The spec requires a timezone designator but does not say whether the wall-clock value is in the schedule's timezone or whether an input offset is echoed or converted. I only check that the offset is present and that the instant is correct.
- **Fractional seconds and extra formats.** Not specified: fractional seconds in `--now`, `at` or `once` timestamps, and whether `at` for `daily` or `weekly` can include seconds.
- **Empty or missing `days`.** Not specified whether a weekly job with an empty or missing `days` list is an error or never due.
- **Relative `--mount`.** Not specified whether a relative path resolves against the working directory. I always pass an absolute path.
- **DST and midnight edges.** Not tested. The spec does not describe behaviour across DST changes or for a trigger that falls on a day boundary in the schedule timezone.
- **Non-due, enabled jobs.** The spec only says disabled jobs emit nothing and that `JOB_ELIGIBLE` means due. I treat that as meaning enabled, non-due jobs emit nothing either (R29).