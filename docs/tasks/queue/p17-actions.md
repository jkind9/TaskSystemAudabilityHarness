---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 16
id: p17-actions
title: Verify each finding and produce one ordered action list
status: done
rank: 17
waits_on: p16-reviews:adopted
adopt_if: Both real fixture defects surface. Zero unsupported blockers. Every unresolved claim stays visibly open. Every action has a source, owner and completion check. No majority vote or stale finding decides acceptance.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Verify each finding and produce one ordered action list

## In plain English

Two reviewers can agree and both be wrong. Check each claim on the version they reviewed and run a separate test for errors both missed. Show the evidence and disagreements beside each action.

An independent insert found a defect neither reviewer reported. A caller test settled their disagreement. Two unsupported citations remain open and two false alarms were disproved. Synthetic examples only. The ordered list is in Reports/actions.md. No actual reviewer or change was commissioned.

## Goal

Compare merging by agreement with evidence-based reconciliation on the frozen delivery.

## Plan

1. Verify citations and rerun material counterexamples independently. Include a duplicate email both missed, disputed zero export, two false alarms, a removable wrapper, a wrong line and unavailable evidence.
2. Run `node --test study/actions.test.cjs study/review-packet.test.cjs`. Group by requirement and failing behavior. Order confirmed blockers, required fixes, unresolved checks and optional simplifications. Retain both sources and disproofs.
3. Require severity, role, supporting locations, expected and actual outcome, dissent, uncertainty, specific recheck and total cost. Change the delivery and invalidate affected findings. Compare with the sealed key.

Estimate: 50 min offline.
