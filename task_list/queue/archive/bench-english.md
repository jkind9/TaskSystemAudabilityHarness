---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 131
id: bench-english
title: Bench: score plain English with a blind reader
status: done
rank: 3
waits_on: bench-arms
adopt_if: Readers score at least 30 points higher on true reports than on swapped ones, and two readings of the same report agree at least 80% of the time.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Bench: score plain English with a blind reader

## Goal

Measure whether a reader can learn the outcome from a closing report alone. About 2 million tokens.

## Plan

1. Write tools/discern/reader.cjs. A fresh Luna sees one closing report, without its set-up's name, and answers: is the analysis usable, what is the main number, what is the main limit. A script grades the first two against answer.json. 2. Also count words, numbers per 100 words, words per sentence and unexplained IDs. 3. Validate: true reports against reports swapped with another task's. 4. Baseline on queue-luna. Write docs/harness-investigation/overnight-2026-12-23/bench-english.md.
