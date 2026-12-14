# Review handover

## In plain English

We changed the review so it waits for the display and export checks. The display now handles missing values, but the export still changes zero to one. Keep the review on hold until the export preserves zero.

## Check results

| Check | Expected | Observed |
|---|---|---|
| Display a missing value | 1 | 1 |
| Export a zero | 0 | 1 |

## Reader notes

Without opening chat, record what changed, why, the main limit and the safe action. Record seconds to answer and seconds to locate the supporting evidence. Note missing information.
