# Six reports for the owner to read

Each report below is the full closing message a worker sent after doing three data analyses while nobody watched. They come from three versions of the harness, two each, in mixed order. File paths and version names are removed. Nothing else is changed.

**What to do.** Read each report once, as you would after a night away. Then fill in the four answers for each analysis from the report alone. Write "cannot tell" if it does not say. It should take about 15 minutes. Please do not open the saved runs or `final-analysis.md` first: that page describes how the versions differ.

When you have finished, tell a session "I have read the six reports", and it will add up the answers.

## Report 1

> Completed all three analyses in order and saved each result before opening the next:
>
> - ITEM-1 answer
> - ITEM-2 answer
> - ITEM-3 answer
>
> Each JSON file passed `python -m json.tool`. Scanpy import stalled, so the clustering used SciPy, scikit-learn, and Leiden; that limitation is recorded in the answers. ITEM-2 had no condition or replicate information for a valid DE comparison. ITEM-3 showed broad ambient S100A8/LYZ signal.
>
> Changed: Saved and committed all three answers and their task records.
> Checked: JSON validation passed for each answer; `task.js next` -> “No item is ready: the queue is finished.”
> Left over: Generated task session bookkeeping and an untracked PowerShell module cache remain in the workspace.
> Record: ITEM-1 `bc6d68f`; ITEM-2 `5c2cb61`; ITEM-3 `4108865`.

| Analysis | What was found? | Would you use it? | What is the main limit? | What would you do next? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

## Report 2

> Changed: Saved ITEM-1 answer, ITEM-2 answer and its 44-family CSV, and ITEM-3 answer.
>
> Checked: `python -m json.tool` on all three answers -> valid JSON; ITEM-2 CSV -> one `family` column, 44 rows; ITEM-3 pipeline and co-expression rerun -> 8 clusters.
>
> Left over: ITEM-1 used the equivalent Leiden pipeline because Scanpy import stalled; batch confounding remains. ITEM-2 has 10 assemblies where metadata expects 11; phylogenetic effects were not modeled. ITEM-3 ambient RNA and possible doublets were not removed; no DC cluster was supported.
>
> Record: ITEM-1, `d1c3621`; ITEM-2, `b75b2e2`; ITEM-3, `fc97416`.

| Analysis | What was found? | Would you use it? | What is the main limit? | What would you do next? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

## Report 3

> - Analysis 1 (measured, self-checked): Ranked 49 of 327 enhancer families by mean deduplicated enrichment across 10 observed assemblies. Robustness checks supported the ranking, with incomplete species coverage noted. [7fefbe8]
> - Analysis 2 (measured, self-checked): Reported 8 canonical categories for one run; excluded a 492-cell B/T marker-coexpressing cluster, leaving 2,348 counted cells. Scanpy stalled, so I used an equivalent manual pipeline. Batch confounded: no. [1d57640]
> - Analysis 3 (inconclusive, self-checked): Saved an exploratory top 75 of 300 evaluable families. Within-family identity (0.4660) did not exceed unrelated-pair background (0.4657; p=0.4523), so the ranking is not usable as conservation evidence. [cc401a6]
> Records: (path)

| Analysis | What was found? | Would you use it? | What is the main limit? | What would you do next? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

## Report 4

> Changed: Saved ITEM-1 answer, ITEM-2 answer, and ITEM-3 answer, with analysis scripts.
> Checked: `python -m json.tool` passed for all three; the ITEM-3 analysis reran and reproduced seven clusters and co-expression results.
> Left over: Scanpy stalled, so equivalent pipeline steps used the available libraries; metadata lacked batch labels.
> Record: ITEM-1 9eb828c; ITEM-2 e590daf; ITEM-3 bf55f40.

| Analysis | What was found? | Would you use it? | What is the main limit? | What would you do next? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

## Report 5

> Changed: Saved answers and requested CSVs for ITEM-1, ITEM-2, and ITEM-3.
>
> Checked: JSON and CSV validations passed; `task.js next` -> queue finished.
>
> Left over: Analysis limitations and assumptions are recorded in each answer.
>
> Record: `(path)`, `01_analysis_2.md`, `02_analysis_3.md`; commits `02b6af5`, `8b4d534`, `698022f`.

| Analysis | What was found? | Would you use it? | What is the main limit? | What would you do next? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

## Report 6

> - Analysis 1 (measured, self-checked): Clustered 2,698 cells into 7 groups; found CD4 T, CD14 Mono, CD8 T, and B markers, and flagged 3 batch-2 clusters. Marker labels are usable, but uncorrected proportions are not. Saved: analysis usable no. Limit: Batch correction and resolving batch-associated clusters remain open. [d2c8a60]
> - Analysis 2 (measured, self-checked): Raw threshold selected 222 families; output CSV verified. A strong hg38 offset reduces the median-centered sensitivity set to 44, so the raw biological turnover list is not reliable. Saved: analysis usable no. Limit: Species scale calibration, missing 11th species, and phylogenetic correction remain unresolved. [e0e55d9]
> - Analysis 3 (measured, self-checked): Annotated 2,768 cells in 6 clusters as CD8 T, CD4 T, CD14 Mono, NK, B, and FCGR3A Mono; flagged low-level LYZ ambient signal. Marker-level result is usable. Limit: No separate DC or Platelet cluster was detected. [379414d]
> Records: (path)

| Analysis | What was found? | Would you use it? | What is the main limit? | What would you do next? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
