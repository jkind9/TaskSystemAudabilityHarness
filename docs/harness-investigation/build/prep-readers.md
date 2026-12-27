# The blind reader script, fixed before any comparison result · prep-readers

**Ready.** [readers.cjs](../../../tools/redesign/gate/readers.cjs) fills the reading page with the choices of fresh model readers. It was written before any comparison run existed, so nothing about it could be fitted to a result.

## How a pair is decided

- Each pair goes to 16 fresh sessions, 8 Haiku and 8 Luna. Half see the reports in one order and half in the other.
- A report wins only if it leads in both orders. Otherwise the pair is a tie, because position may have decided it. A tie counts for neither build.
- The readers see the two reports and nothing else. They are asked which one better leads to the right next action with its limits intact. They are told not to prefer a report for its length.
- Every vote is saved. An unreadable reply is no vote and is asked again.

## The readers must qualify first

They first read 12 [pairs with a planted fault](../../../tools/redesign/gate/planted.json). Six have the key limit removed. Six recommend a harmful next step. The sound report must win at least 90% of these pairs, so 11 of 12. Otherwise the script refuses to read the page.

In three pairs the faulty report was padded until it was longer than the sound one. A reader that only likes long reports would fail those.

## Checks

`node --test tools/redesign/gate/readers.test.cjs tools/redesign/gate/gate.test.cjs` · 14 passed, 0 failed · no model used

- A report that wins in only one order gives a tie.
- Readers that always pick the sound report get all 12 planted pairs right, with 192 votes.
- Only the Choice lines of a page change, and the judge reads them.

## Limits

- The planted faults were written by hand on reports from the [wording pilot](style-pilot.md). Real differences between the builds will be smaller.
- A model's preference is not the owner's.

Task 215
