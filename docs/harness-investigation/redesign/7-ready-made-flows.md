# Ready-made flows

## What to do, and why

Ask "Plan a review of report.md, have Luna, Haiku and Luna check it independently, combine their findings, then fix each agreed error."
Use a saved list for that request and show the chosen workers before starting.
Default to one task when one check settles the question, since a single subtraction check would have caught every error here.

## What we knew

The queue stores a requested model and can wait for several items. It neither launches workers nor turns results into more work. A sentence can select a known file through the assistant. There is no general sentence parser.

## What the research says

- [Wang et al., ACL 2023](https://aclanthology.org/2023.acl-long.147.pdf) found that detailed planning before solving raised accuracy 2.9 percentage points over step-by-step prompting on 1,319 maths questions. This peer-reviewed test used one prompt. It gives no evidence for paying a separate planner.
- On [805 instructions](https://github.com/tatsu-lab/alpaca_eval/issues/33), [Wang et al., 2024 preprint version, table 4](https://arxiv.org/html/2406.04692v1) reported length-adjusted win rates of 58.0% combining three different models and 56.1% repeating one, against 47.8% with one proposal. [Li et al., 2025 preprint, table 1](https://arxiv.org/html/2502.00674v1) reversed the ranking on the same benchmark. Combining repeated WizardLM answers scored 65.7%, mixing models 59.1% and WizardLM alone 53.1%. These judges rated answers, not fault lists.
- [Debate or Vote, NeurIPS 2025](https://papers.nips.cc/paper_files/paper/2025/file/934252acd87f254d5d4672fbde283bd2-Paper-Conference.pdf), peer reviewed, averaged seven tests. Qwen scored 72.05% alone, 73.77% after two rounds of debate and 76.91% voting independently. Yet in [Minority Sentinel, 2026](https://arxiv.org/abs/2606.29270), three models on six benchmarks had the right minority answer in about one quarter of disagreements. Workshop acceptance reported, review process unverified.
- [Airflow](https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/dynamic-task-mapping.html) creates one task per entry returned by an earlier task. This is a design example.

## What we tested

[Rules set first](../../../tools/redesign/7-flows/plan.md).

1. **Load a file. Passed.** Each [JSON list](../../../tools/redesign/7-flows/review.json) uses rows like `{"id":"merge","title":"Combine reviews","model":"luna","after":"first,second,third"}`. Omit after to start immediately. All nine items kept their models and waits across review (5), research then decide (2) and build then check (2). Only the first flow ran through to completion.
2. **Grow from the result. Passed with stand-ins.** Each reviewer received just its own planned prompt. The first flagged the sum. The second failed. The third flagged sum, unit and another issue. Waiting on plain IDs let the merge run after all three finished. Waiting on `plan:result` and `merge:result` required saved results. The script ran two agreed actions once each, citing first and third for sum and third for unit. It skipped the unapproved issue, accepted an empty list and rejected an unknown source. Agreement was supplied. Workers simulated fixes by writing receipts. Shared-folder isolation remains untested.
3. **Use three by default. Missed.** Recounting [24 saved reviews](../next-version/r2-reviewer.md) gave five alarms on twelve weak answers and four on twelve good ones. Verdicts differed in three of four pairs of weak answers to the same question. Those were different answers.

For the live test I changed three differences in a copy of [this report](../next-version/r2-reader.md) from 44, 22 and 44 to 43, 28 and 45. Each batch shared the first Luna answer across comparisons. Three Luna calls and one Haiku call ran independently. We rotated file entry, ordinary entry and no queue. Each supplied the identical title to fresh workers. This tests reviewer choice only.

Each cell gives faults found by keeping every distinct suggestion / false alarms / correct findings a majority vote would discard. Rows follow run order.

| Entry | Luna | Three Luna | Two Luna + Haiku | Haiku alone |
|---|---|---|---|---|
| File |1/0/0|1/0/0|3/0/2|3/0/0|
| Ordinary |0/0/0|2/0/2|3/0/2|3/0/0|
| None |2/1/0|2/1/1|3/1/1|3/0/0|
| Ordinary |1/0/0|2/0/1|3/0/1|3/0/0|
| None |0/0/0|1/0/0|3/0/2|3/0/0|
| File |1/0/0|2/1/1|3/1/1|3/0/0|
| None |1/0/0|2/1/2|3/1/2|3/0/0|
| File |0/1/0|3/1/3|3/1/0|3/0/0|
| Ordinary |1/0/0|1/1/0|3/1/2|3/0/0|

Keeping all findings lost zero. Voting lost 13 of 27 mixed hits. Neither trio always added a fault without extra alarms. Haiku alone matched all mixed hits at lower cost, an observation after scoring. One table cannot rank models generally.

## Decisions for the new harness

| Keep, change, drop or add | What exactly | Evidence, and how strong | Patch file, or none | Files it touches | Tests that must pass | How to undo it |
|---|---|---|---|---|---|---|
| Add | Load trusted lists | Nine exact entries | [Patch](patches/7-add-flow.patch) | harness/task-system/add-flow.js | Three files and suite | Reverse patch |
| Keep | Runner adds agreed items with sources | One simulation | None | Runner only | Failure, duplicate, lone, empty, unknown | Enter by hand |
| Drop | Automatic panels and voting | One table, weak | None | None | Repeat on more documents | Request a panel |

The proposed runner would claim with `begin --from ID --model LABEL`. Map luna to `codex exec -m gpt-6-luna --json -` and haiku to `claude -p --model claude-haiku-5-5 --tools "" --output-format json`. Pass only the document and prompt in separate workspaces. Save receipts and check the actual model. Stop on mismatch. Keep lone findings for checking. Record a reason for each rejection. Never execute review text as commands.

## Not settled

The owner chooses which fixes may run unattended. Until specified, hold disputed work. Test a restart halfway through adding items before automating retries. The loader can leave a partial list. Compare a model-written merge against the saved letters next.

## How to repeat it

Apply the patch to lab commit `1c82b25` (local result `db2f5ce`). From candidate run `node tools/redesign/run-harness-tests.cjs private/lab-7-flows` (447 passed, two skipped). In [the scripts folder](../../../tools/redesign/7-flows) run `node check.cjs` and `node score.cjs`. From candidate run `node tools/redesign/7-flows/live.cjs` with both lab commits available. I estimated 83,000 per call with a 211,000 reserve per worker. GPT-6 Luna low effort and Claude Haiku 5.5 used 316,700 new tokens. [All answers and costs](../../../kept-data/redesign/7-flows/live.txt) list three Luna then Haiku per batch. A, C and D are faults. B is correct. A dash means no alarm. [Saved scores](../../../kept-data/redesign/7-flows/results.txt) cost no new tokens.
