# Two scripted reviews of the example change

## In plain English

The database accepted the same email twice. Both reviewers missed this. One also missed that an export changed zero to one. Keep the example on hold until both defects are fixed and two open questions are resolved.

These are synthetic defects for testing the review process. They do not describe the shared harness.

| Priority | Who acts and what to do | Evidence and disagreement | Completion check |
|---|---|---|---|
| Block | Database author, preserve uniqueness | Neither reviewer flagged the [insert test](../study/actions.test.cjs#L10). Two identical inserts left two rows. | Reject the second insert and retain the first row. |
| Repair | Author, preserve zero on export | X rejected, Y accepted. The [export](../study/callers.cjs#L14) returned 1 for 0. | Check that the export returns 0 and missing values still display 1. |
| Verify | X, replace the citation | Line 99 is outside the [file](../study/callers.cjs). | Give a line at the same revision and rerun the example. |
| Verify | Y, recover the missing trace | No accessible file supports the additional claim. | Locate it and check its contents against the frozen revision. |
| Optional | Author, pass the helper directly | X questioned the [wrapper](../study/callers.cjs#L13). Both callers behaved the same without it on three inputs. | Repeat the caller checks after removal. |

Both reports also rejected the display default. The actual output was the expected string 1, so this objection was disproved. The first draft of the fixture had stale line numbers. The corrected test checks the cited source lines directly. A changed delivery or missing reviewer blocks a complete decision.

Run `node --test study/actions.test.cjs study/review-packet.test.cjs`. The [recorded output](../docs/tasks/checks/16.json) includes the decisions and evidence. The exercise assigns five invented units to each reply and three to verification. No real price or independent reviewer performance can be inferred.
