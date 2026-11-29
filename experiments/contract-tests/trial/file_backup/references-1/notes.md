Unspecified:

- **Exit codes and error codes:** the spec names none. Success exit status is not asserted, and R29–R33 only assert a nonzero exit, so they are marked `_inferred`.
- **Error behaviour for invalid input:** whether a missing source directory, unknown timezone, unknown `kind`, or malformed `--now` fails at all (R29–R33).
- **Value of `now_local`:** in the examples `--now` and the trigger time are equal, so only the format is asserted. The offset value for non-UTC zones is also not asserted.
- **`jobs_total` with disabled jobs:** only all-enabled and empty schedules are asserted, so it is unclear whether disabled jobs count.
- **Zero-directory `**`:** whether `**/*.bin` matches a root-level `E.bin`. No test relies on it.
- **Single `*` and `/`:** the non-crossing of `*` is inferred from "`**` may cross `/`". R15 asserts it, but the spec does not state it directly.
- **Event ordering across jobs:** whether all `JOB_ELIGIBLE` events come before any `JOB_STARTED`, and whether `JOB_ELIGIBLE` precedes its own `JOB_STARTED`.
- **Empty source:** the `JOB_COMPLETED` counts for a due job whose source has no files.
- **Omitted fields:** defaults for `exclude`, `source`, and `--mount` when omitted, and any effect of `tags` or `destination`. The helper always sets `exclude`, `source`, and `--mount`.
- **Tree contents:** whether hidden files, empty directories, and symlinks count as files. The tests use only plain files.
- **Numeric edge cases:** fractional `--duration` values, and `once` timestamps with seconds or offsets. Only integer hours are used. R28 covers an offset on `--now` only.
- **Sort comparisons:** whether ids and paths compare by code point or by locale. The tests avoid mixed case and the `.` versus `/` ambiguity.
- **Output purity:** whether stdout may contain anything besides event lines. The tests assume it may not.
- **Invalid `at` and `days` values:** a bad `at` for `once`, or an invalid day name in `days`, are not tested.