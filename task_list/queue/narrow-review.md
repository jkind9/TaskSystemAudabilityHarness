---
id: narrow-review
title: Try a narrow review of finished code by a fresh helper
status: queued
rank: 12.5
waits_on: core-decision:adopted
adopt_if: The rule is written before the run. It finds clearly more real faults than the lead's own second look for the same tokens and few false alarms.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Try a narrow review of finished code by a fresh helper

## Goal

Does a cheap review of one change by a fresh helper find most of what an expensive one finds?

## Plan

1. Read docs/helper-choice-tests.md in branch torashin-main. One Opus reviewer looking at one feature found 20 faults at low effort for 2.01 dollars and 21 at high effort for 2.81. The high review of the whole program listed about six faults in that feature. So the narrow view mattered more than the effort. Each case ran once, on Opus, in a large program full of faults. Our runs cannot use Opus, so this may not carry over. 2. Test on Haiku 5.5 and Sonnet 5.6 only, with planted faults and clean changes, so false alarms count too. 3. The reviewer gets the request, the change and the tests, never the author's conclusion. The author confirms each fault before fixing it. 4. Compare with no review and with the lead's own second look at equal tokens. 5. A model run needs the owner's yes to its size and cap.
