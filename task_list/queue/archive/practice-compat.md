---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 240
id: practice-compat
title: Preserve the original practice stopping rule
status: done
rank: 12
waits_on: practice-meter
adopt_if: The documented practice commands have a usable dispatch path with known charges and explicit caps. Bound-aware workers still reserve upfront. No launch or extra allowance is authorised.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Preserve the original practice stopping rule

## Goal

Does the new check confuse a launch cutoff with a guaranteed maximum? Preserve the original practice contract without losing charge accounting. Offline only.

## Plan

1. Compare the two inherited practice briefs and README with the code before and after practice-meter. 2. Preserve the original start cutoff for legacy commands, including renamed equivalents. Keep strict reservations when an actual bound exists. Keep the historical analysis unchanged. 3. Verify incomplete usage and quota still halt the pool, no job starts after the cutoff, late charges are reported, and previous regression cases still pass. Keep the live hold.
