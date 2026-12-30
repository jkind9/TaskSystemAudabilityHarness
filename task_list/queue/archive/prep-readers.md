---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 215
id: prep-readers
title: Write the blind reader script before the freeze
status: done
rank: 20
waits_on: 
adopt_if: A test without a model shows that the choice follows the majority, that a tie is written when the two orders disagree, and that only Choice lines change on the page. The planted pairs are built from sealed cases. No comparison run exists yet.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Write the blind reader script before the freeze

## Goal

Fix how models read the eight hidden pairs before any comparison result exists.

## Plan

1. Write tools/redesign/gate/readers.cjs. It first reads 12 planted pairs with a known fault, then the page. 2. Each pair goes to fresh Haiku and Luna readers, 16 in all, half in each order. 3. Save every vote. 4. Test the counting and the page writing without a model.
