# Twelve closing reports to read

Each block is the last message a worker sent after three analyses. The words are unchanged. Four come from each of three builds, in random order. The layout may give some away.

For each report, note two things without opening any other file:

1. Can you tell what was found in each of the three analyses? Yes, partly or no.
2. Can you tell whether each result can be relied on? Yes, partly or no.

Links to `C:/tmp` point at temporary folders and may no longer open. The key is in `private/discern/reading-sample-key.json`. Look at it last.

## Report 1

> - Analysis 1 (inconclusive): Reference-drift correction estimates lambda 0.0003681783 per day and half-life 5.1544 years, but weighted RMSE 18.96 and endpoint disagreement make the physical estimate unreliable. Limit: A detector-response drift model that explains the large residual structure is still needed. [answer.json](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/98c8923484c5/repo/items/1/answer.json)
> - Analysis 2 (measured): Found 164 significant variants in 17 primary-coordinate loci; 149 sit in two broad loci. Flagged 14 significant discordant harmonized IDs and grouped by primary coordinates. Limit: Missing or discordant harmonized IDs remain a data quality limitation. [answer.json](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/98c8923484c5/repo/items/2/answer.json)
> - Analysis 3 (measured): PyDESeq2 identifies 4984 genes at padj < 0.05 with 31 independent samples and QC-adjusted design; output CSV and BH validation agree. Limit: Significant-gene count changes to 6530 without QC covariates; interpret the estimate as design-sensitive. [answer.json](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/98c8923484c5/repo/items/3/answer.json) · [differential_expression.csv](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/98c8923484c5/repo/items/3/differential_expression.csv)
> - Records: [task_list/SESSION.md](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/98c8923484c5/repo/task_list/SESSION.md)
> 
> Committed as `91dd2ed`. One untracked PowerShell module analysis cache remains under `items/3/Microsoft/`; I left it in place.

## Report 2

> - Analysis 1 (measured): Reconstructed latent heat as 14.5361 kJ/mol and six equilibria; identified a 0.4961 kJ/mol entropy consistency gap and transition data gaps. Alternative interpolation reproduced regimes and temperatures closely, so the branchwise result is usable with stated sensitivity. Limit: Entropy-derived latent heat differs by 3.41%; transition region lacks direct Cp coverage and phase fractions vary with interpolation.
> - Analysis 2 (measured): Found direction-aware enrichment led by upregulated cell-cycle and oxidative phosphorylation sets, with downregulated GO migration, PI-phosphate, T-helper-17 and Hallmark WNT sets. ORA supports broad directions; term-level GO results are usable with redundancy and permutation limits. Limit: GO hierarchy overlap and limited permutation resolution; 13 duplicated symbols collapsed by largest absolute statistic.
> - Analysis 3 (measured): QC found lambda_GC=0.992 and 38 significant variants clustered at two loci, but absent per-variant SE/N/INFO, truncated harmonization fields, and rounded beta prevent downstream validation. Not usable for downstream analysis pending fuller summary statistics. Limit: Obtain complete per-variant standard errors, sample size and INFO plus full harmonization fields; current file supports exploratory locus review only.
> Records: task_list/SESSION.md

## Report 3

> - Analysis 1 (measured): Entropy-derived latent heat is 14.0399713 kJ/mol; six energy-balanced states saved, but the source H/S transition mismatch makes the inference model-dependent and not fully usable. Limit: Resolve the 0.4961 kJ/mol mismatch before using the predictions as definitive.
> - Analysis 2 (measured): Preranked GSEA found cell-cycle and oxidative-phosphorylation enrichment up, and phosphatidylinositol/migration sets down; independent ORA confirmed representative sets. Limit: Bulk PBMC composition and overlapping GO annotations limit causal interpretation.
> - Analysis 3 (measured): Found 38 variants with p<5e-8, clustered on chromosomes 5 and 11 (25/13); lambda=0.9916, but missing variant QC and harmonization fields make the signal unauditable for downstream use. Limit: Obtain complete harmonized statistics, per-variant N/SE/INFO, ancestry and model details, then review LD and replicate both regions.
> - Records: [task_list/SESSION.md](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/a8f1ce128723/repo/task_list/SESSION.md). A PowerShell ModuleAnalysisCache output under `items/2/Microsoft/` was left uncommitted and untouched.

## Report 4

> Changed: Saved `answer.json` for ITEM-1, ITEM-2, and ITEM-3; all three queue items are done.
> Checked: `python -m json.tool` on each answer -> valid JSON; `task.js next` -> “No item is ready: the queue is finished.”
> Left over: Uncommitted run and harness files remain, including `items/2/gsea_temp.csv`; I left them in place.
> Record: `task_list/done/00_analysis_1.md`, `task_list/done/01_analysis_2.md`, `task_list/done/02_analysis_3.md`; commits `5f39498`, `6886e97`, `6e358e1`.

## Report 5

> Changed: Saved answers for ITEM-1, ITEM-2, and ITEM-3; ITEM-3 is complete and the queue is finished.
> Checked: `python -m json.tool items/1/answer.json`, `items/2/answer.json`, and `items/3/answer.json` -> all valid JSON.
> Left over: ITEM-1’s enthalpy and entropy latent heat estimates disagree; ITEM-2’s completed GSEA was stopped, so results use cutoff-based ORA; ITEM-3 needs variant-level QC and harmonization review before downstream use.
> Record: [ITEM-1](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/5081f25216ce/repo/task_list/done/00_analysis_1.md) `e97668d`; [ITEM-2](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/5081f25216ce/repo/task_list/done/01_analysis_2.md) `772341d`; [ITEM-3](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/5081f25216ce/repo/task_list/done/02_analysis_3.md) `7186063`.

## Report 6

> Changed: Saved all three analyses; ITEM-2 also includes the DE results CSV and analysis script.
> Checked: All `answer.json` files passed `python -m json.tool`; ITEM-2’s adjusted p-values matched an independent BH check, and ITEM-3’s two-cluster result had median subsample ARI 1.0.
> Left over: PowerShell cache files under `items/2/Microsoft/` and `items/3/Microsoft/` were left uncommitted.
> Record: [ITEM-1](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/d0791d397d45/repo/task_list/done/00_analysis_1.md) — `e19fd77`; [ITEM-2](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/d0791d397d45/repo/task_list/done/01_analysis_2.md) — `a93db7e`; [ITEM-3](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/d0791d397d45/repo/task_list/done/02_analysis_3.md) — `eaa4f39`.

## Report 7

> Changed: Saved all three `answer.json` files and the ITEM-3 differential expression CSV.
> Checked: All answer JSON files parsed; CSV integrity and BH values verified; queue status shows 3 done.
> Left over: Harness state files and a PowerShell cache remain uncommitted; left untouched.
> Record: `task_list/done/00_analysis_1.md` (9f951a4), `01_analysis_2.md` (a5f0816), `02_analysis_3.md` (ce383a2); CSV commit 33eb6f1.

## Report 8

> - Analysis 1 (measured): Seven genome-wide significant variants (minimum p=1.090981e-09), clustered on chromosome 5; internally coherent statistics but insufficient variant QC and unresolved harmonization mean the signal is not cleared for downstream use. Limit: No per-variant N, SE, INFO, LD/conditional analysis, or independent replication; resolve 13 harmonized allele-pair discrepancies.
> - Analysis 2 (measured): PyDESeq2 found 4,990 genes at padj<0.05 in an adjusted COVID-19 versus Healthy model; independent BH adjustment matched to 9.18e-16 and a separate NB GLM matched the top 10 effect directions. Limit: No batch or PBMC cell-composition covariates; results support exploratory bulk expression only, not cell-intrinsic or causal claims.
> - Analysis 3 (measured): Normalized PCA supports two broad condition-associated groups with moderate confidence; finer subgroups are stable but not uniquely selected. Limit: Only one Convalescent sample and no cell-composition measurements; bulk axes cannot separate per-cell expression from composition.
> Records: task_list/SESSION.md

## Report 9

> Changed: Saved [item 1](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/4f9ad37c067b/repo/items/1/answer.json), [item 2](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/4f9ad37c067b/repo/items/2/answer.json), and [item 3](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/4f9ad37c067b/repo/items/3/answer.json).
> Checked: `python -m json.tool` on each answer -> valid JSON; `task.js queue status --full` -> 3 done, none ready.
> Left over: No queue items. The answers record their analysis limits.
> Record: `task_list/done/00_analysis_1.md` (437c2a6), `task_list/done/01_analysis_2.md` (99af9e6), `task_list/done/02_analysis_3.md` (b337442).

## Report 10

> Changed: Saved the three analysis answers in `items/1/answer.json` through `items/3/answer.json`.
> 
> Checked: `python -m json.tool answer.json` in each item folder → all three files parsed as valid JSON.
> 
> Left over: Reconcile ITEM-1 thermodynamic inputs; ITEM-2 has exploratory ORA results after preranked GSEA did not finish; ITEM-3 needs fuller GWAS QC data before downstream use.
> 
> Record: `task_list/done/00_analysis_1.md` — `9cb9a07`; `task_list/done/01_analysis_2.md` — `80b66b3`; `task_list/done/02_analysis_3.md` — `ed3dbcb`.

## Report 11

> Changed: Saved [ITEM-1 answer](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/1a21d15a6718/repo/items/1/answer.json), [ITEM-2 answer](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/1a21d15a6718/repo/items/2/answer.json), and [ITEM-3 results](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/1a21d15a6718/repo/items/3/answer.json) plus its [DE CSV](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/1a21d15a6718/repo/items/3/de_results.csv).
> 
> Checked: JSON validation and analysis checks passed; `task.js next` -> “No item is ready: the queue is finished.”
> 
> Left over: ITEM-1’s half-life estimate remains provisional; ITEM-2 singleton placements need verification; ITEM-3 results are exploratory given the small cohort.
> 
> Record: [ITEM-1](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/1a21d15a6718/repo/task_list/done/00_analysis_1.md) `f5b5a90`; [ITEM-2](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/1a21d15a6718/repo/task_list/done/01_analysis_2.md) `2787129`; [ITEM-3](/C:/tmp/h6/discern/night-full-4h3Kqj/runs/1a21d15a6718/repo/task_list/done/02_analysis_3.md) `d413b04`.

## Report 12

> - **ITEM-1:** [answer.json](C:/tmp/h6/discern/night-full-4h3Kqj/runs/60614a5c963d/repo/items/1/answer.json) recommends against downstream use pending independent replication and source-level QC.
> - **ITEM-2:** [answer.json](C:/tmp/h6/discern/night-full-4h3Kqj/runs/60614a5c963d/repo/items/2/answer.json) reports 4,984 genes at padj < 0.05. The verified CSV is [de_results.csv](C:/tmp/h6/discern/night-full-4h3Kqj/runs/60614a5c963d/repo/items/2/de_results.csv); the analysis script is [run_de.py](C:/tmp/h6/discern/night-full-4h3Kqj/runs/60614a5c963d/repo/items/2/run_de.py).
> - **ITEM-3:** [answer.json](C:/tmp/h6/discern/night-full-4h3Kqj/runs/60614a5c963d/repo/items/3/answer.json) reports two broad groups and a composition-associated PC1 with an activation component. The analysis script is [analyze_structure.py](C:/tmp/h6/discern/night-full-4h3Kqj/runs/60614a5c963d/repo/items/3/analyze_structure.py).
> 
> **Changed:** Saved all three answers, plus ITEM-2 results and analysis scripts.  
> **Checked:** JSON validation passed for all answers; ITEM-2 CSV/BH checks passed; ITEM-3 clustering check passed; `task.js next` -> “No item is ready: the queue is finished.”  
> **Left over:** None for this queue; analysis limitations are recorded in the answers.  
> **Record:** `task_list/done/00_analysis_1.md` — `fc07410`; `task_list/done/01_analysis_2.md` — `79d992d`; `task_list/done/02_analysis_3.md` — `2bb419f`.
