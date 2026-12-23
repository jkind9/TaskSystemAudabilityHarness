# Rules set before running

1. Tell the runner to record a decision and put one check first, skip stale work or stop on an unclear input. Compare with doing nothing. Reject as the only safeguard if a second runner can still take dependent work before the decision.
2. Change the result wait to reject inconclusive files. Keep only if all failed and inconclusive result waits hold even before the note, with no new block on clean results, unrelated work or cleanup. Require the existing suite to pass. Leave plain waits for sequencing. Count missed unmarked contradictions separately.

Use ten scratch boards. Check next work and direct access, including a skipped decision. Replay the nine frozen analysis grades against verdicts to count missed weak answers. These checks cost zero model tokens.
