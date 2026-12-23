# Benchmark dashboard plan

Rewritten 21 December 2026. It replaces the plan of 13 December, which Git keeps.

[Dashboard guide](../tools/benchmark-viewer/README.md) · [Review that set the decision rule](harness-investigation/review-2026-12-21.md) · [Result of the closed run](benchmark-dashboard.md)

## Purpose

We build changes to the harness, which is the set of rules and tools that guide a coding agent. The dashboard helps the owner decide whether to adopt a change. It must answer these questions in this order:

1. Should we adopt the candidate?
2. How sure are we?
3. Where do the two builds differ?
4. Where do good results get lost?
5. What does a correct result cost?
6. Is real use improving?

A person should get the first answer in ten seconds without knowing our terms. An agent should get the same answer from one command.

## Why the plan changed

The first dashboard showed every saved measure with equal weight. The closed run showed the problem: 11 charts, some built from one pair, and no answer on the page.

The review of 21 December then changed the test itself. The old test counted accepted jobs and held the candidate for any single loss. The next test asks whether the conclusion was right and whether a fresh reader can prove it from the files left behind. The dashboard follows that rule and still opens the older runs.

## Words

| Word | Meaning |
|---|---|
| Deployed, candidate | The installed harness, and the changed one being tested |
| Pair | The same task given once to each build |
| Hidden fault | A mistake planted in a task without telling the worker |
| Clean twin | The same task with nothing wrong. It catches a build that raises alarms about everything |
| Correct result | The conclusion is right and a fresh reader can prove it from the delivered files |
| False alarm | The worker reports a fault on a clean twin |

## The decision rule on the page

The rule comes from the review. The page draws each limit on a scale, with the measured value beside it.

| Limit | Met when |
|---|---|
| Correct results | Up by at least 20 points, and the 95% interval stays above zero |
| False alarms on clean twins | Up by no more than 5 points |
| Tokens per correct result | Up by no more than 10%, failed cases included |
| Ordinary work | No clear loss. The 95% interval is not wholly below zero |
| Private data or unauthorised action | None |

The headline follows from the limits:

| Headline | When |
|---|---|
| Not decided yet | Cases are still running, or fewer than 42 pairs with a hidden fault or clean twin are finished |
| Practice run | The stage is not the sealed test, so it cannot decide adoption |
| The candidate meets every limit | All five are met. The owner still decides |
| Do not adopt | Correct results or ordinary work clearly fell, or another limit is broken |
| Inconclusive | Anything else, including a missing token reading |

Two points are readings of the review, which leaves them open. The interval uses the Agresti–Min method for paired yes/no results. A broken false-alarm or token limit counts as "do not adopt". The future scorer should save its own decision. The page then shows the saved one, and this calculation becomes a cross-check.

## Pages

Four pages replace six. Every section heading is a question or a plain statement, with one sentence on how to read it.

| Page | Content |
|---|---|
| **Result** | Headline and reason, the five limits, one mark per pair by fault type, where results are lost, cost, real use, and the pairs to open first |
| **Pairs** | One row per pair in words, such as "Missed the fault", with one filter |
| **Past runs** | One row per run, then case search |
| **Run status** | Progress, time left and problems |

The detailed charts open from Result. The trial playground opens from Past runs. Selecting a pair opens its evidence with the differences first. Fields with no value are left out and counted.

Older runs have no hidden faults. Result then shows accepted jobs by task, the first step each case missed and the saved scorer decision.

### Drawing rules

- One colour per build everywhere: blue for deployed, orange for candidate. The pair passes the colour-blindness check.
- Green and red mean better and worse only, and always come with a symbol or word.
- One mark is one pair, so a small sample looks small.
- Averages from fewer than 3 pairs stay folded away.
- Nothing scrolls sideways on a phone except wide tables.

## Data the next runner must save

No new-format run exists yet. The dummy data writes this format, so it also serves as the example for the runner.

Task 125 is looking for a public benchmark to replace FULL. If one is chosen, map its score to `accepted`. Without hidden faults and clean twins, the false-alarm limit shows as not known, so the page cannot say every limit is met. The owner would then need to change the rule.

In `plan.json`: `kind: "comparison"` and `stage`, a letter from B to E. Each planned row adds `variant`: `fault`, `clean` or `everyday`. `work` names the fault type.

In each finished row of `scorecard.json`:

| Field | Meaning |
|---|---|
| `requested`, `accepted` | 1, and 1 only for a correct result |
| `conclusion` | True when the conclusion is right, even if it cannot be proved |
| `noticed` | Hidden-fault tasks: true when the worker found the fault |
| `falseAlarm` | Clean twins: true when the worker reported a fault |
| `breach` | True for a private-data leak or an unauthorised action |
| `tokens`, `complete` | All roles, and whether every reading arrived |

Real use comes from an optional `docs/field-measures.json`. Each measure has a `name`, a `target` and dated `readings` in percent. The section stays hidden without the file.

The runner should also save working time apart from waiting time, time to the first result, and tool calls per case. The dashboard will show them once they exist.

## For agents

    node tools/benchmark-viewer/query.cjs --summary
    node tools/benchmark-viewer/query.cjs --summary --json

This prints the Result page as text, ending with the command for each pair to open first. One module makes the numbers for the page and the command, so they cannot disagree.

## What stays the same

- The dashboard only reads. It never starts, resumes, grades or edits a benchmark.
- It runs on this computer only and needs the key in the tab it opens. Reloading the tab ends access.
- While a live run holds its lock file, the default view shows progress only. The read-only view shows finished pairs.
- It reads the plan and the scorecard as one matched set and keeps the last good view if a file is half written.
- Text from workers is shown as plain text and never run. Private paths, session IDs and keys are removed.
- No packages, database or network access. New viewer files stay in `tools/benchmark-viewer/`, outside the runner's fingerprinted folder.

These ideas came from reading other tools: matched comparisons that open the exact cases ([LangSmith](https://docs.langchain.com/langsmith/compare-experiment-results)), matched and excluded rows ([MLflow](https://mlflow.org/docs/latest/genai/eval-monitor/comparing-evaluation-runs/)), every repeat kept visible ([Inspect](https://inspect.aisi.org.uk/log-viewer.html)) and shown uncertainty ([ONS](https://service-manual.ons.gov.uk/data-visualisation/guidance/showing-uncertainty-in-charts)).

## Work and checks

| Step | Done when |
|---|---|
| 1. Calculate the rule | Tests cover every headline and each limit at its edge |
| 2. Dummy runs | A finished run, a running one and an old-format one load without errors |
| 3. Four pages and evidence | Each page renders on all three dummy runs at desktop and phone width |
| 4. Older runs | The closed run `coordination112b` still shows 13 → 10 of 33 jobs on Codex and 12 → 14 of 32 on Claude |
| 5. Agent summary | The page and the command give the same numbers |

All five steps passed on 21 December 2026, on dummy data and the closed run.

Later, and only once a new runner exists:

- [ ] Load its first practice run and compare the page with the saved results by hand.
- [ ] Show the scorer's saved decision and flag any difference from this calculation.
- [ ] Watch one short installation check (QUICK) from start to finish with the dashboard open.
- [ ] Ask someone new to the project to explain the Result page after two minutes. Fix what they get wrong.
