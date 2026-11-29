Assumptions behind the tests, where the spec is silent or could be read more than one way:
- `*` does not match `/` and `**/` matches zero or more directories, as the spec's Example 1 implies.
- `now_local` is checked against the trigger time in the schedule's timezone. The tests only check it where the trigger equals `--now`, so they don't depend on which of the two it reports otherwise.
- Tests avoid counting `JOB_ELIGIBLE` events for windows that contain several occurrences, and they avoid fractional `--duration` values.
- Error handling (missing files, bad YAML) is not covered, because the spec doesn't define it.