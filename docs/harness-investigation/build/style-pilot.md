# Which report wording do readers understand best? · style-pilot

**Keep the build's wording as it is. The plain-language style stays out.** None of the three alternatives helped readers. The two that add an instruction made reports about 40% longer and brought in more numbers that the work never produced.

| | As it is | 76-token instruction | Instruction and example | Plain-language style | No report (control) |
|---|---:|---:|---:|---:|---:|
| Answers right | 90% | 88% | 87% | 90% | 13% |
| ... what happened | 63% | 58% | 54% | 62% | 25% |
| ... the number that supports it | 97% | 96% | 96% | 96% | 0% |
| ... what could make it wrong | 100% | 100% | 100% | 100% | 13% |
| ... what to do next | 100% | 100% | 100% | 100% | 13% |
| Wrong next actions, of 384 | 0 | 0 | 0 | 0 | 0 of 96 |
| Limits lost, of 48 | 0 | 0 | 0 | 0 | |
| Numbers not found in the work log | 47 | 74 | 97 | 50 | |
| Words per report | 142 | 194 | 201 | 146 | |
| Tokens to write one report | 3,357 | 4,118 | 4,121 | 4,232 | |

| Against the current wording | Change | Chance alone, corrected for three tests | Decision |
|---|---:|---:|---|
| 76-token instruction | −1.6 points | 0.89 | Drop |
| Instruction and example | −2.5 points | 0.20 | Drop |
| Plain-language style | −0.3 points | 0.90 | Drop |

## How it was done

Haiku 5.5 wrote 96 closing reports from 12 invented work logs: three that worked, three that failed, three with thin evidence and three with conflicting results. Each wording got two reports per log. Then 64 fresh Haiku and 64 fresh Luna sessions each read one report per log and answered four questions from it. Every report was read 16 times. A script marked the answers.

The logs, questions, right answers and the rule for keeping a wording were committed in `3250259` before any report was written. The result matches the prediction on the board, which was that no wording would clearly win.

## What it cannot show

- Two questions reached 100% for every wording. They cannot tell the wordings apart. Harder logs might.
- The labels for "what happened" overlap. Readers often called a conflicting result unproven, which is a fair reading. This lowered every wording alike. I did not rescore.
- A number not in the log can be a fair sum, such as a percentage. Those counts were not checked one by one.
- The readers were models. Luna also had the live guide in its instructions, because this PC has no separate sign-in for it. It was the same for every wording.
- The plain-language style is about 550 tokens. Adding it whole would also have pushed the build past 60% of dev's text.

## Evidence

`node tools/redesign/9-style/pilot.cjs run 8` · exit 0 · 96 of 96 reports and 136 of 136 readings · no failures · 2.39 million tokens of an 8 million cap

Working rules used for every wording: `core/AGENTS.md` at build `c9ce861`

- All reports, replies and marks · `private/style-pilot/` · result.json `27c88fe5716d07c044f91d548654e888df6dc575478cb5f8a85d8f7bb0540589`
- [Cases](../../../tools/redesign/9-style/cases.cjs) · [Runner](../../../tools/redesign/9-style/pilot.cjs) · [Scoring](../../../tools/redesign/9-style/score.cjs) · Task 212
