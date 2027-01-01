# The files of a relay project

A relay project is one piece of work spread over six days. Each day the owner sends one message. This page says only what
differs from [FORMAT.md](FORMAT.md). The files, `layOut`, the rules for a check and the rules for fairness are the same.

`jobs/relay-sample/` is a finished example with 8 pieces. Look there where FORMAT.md speaks of `jobs/sample`, and use
`prove-relay.cjs` where it speaks of `prove.cjs`. The example is far too small: yours has 18 pieces. Run
`node prove-relay.cjs <name>` often. It looks at the days, the numbers and the quotes first, in seconds. Only when those are
right does it try the answers, which takes some minutes. You are done when it ends with `PROVED`.

`node prove-relay.cjs relay-sample --small` shows what a good run looks like. `--small` is only for the example.

## What FORMAT.md asks for and a relay does not have

No single list of eight, no `messages` partway, no `joins`, `planted`, `early` or `after`, and no state `not-joined`. Nothing
has to wait, and no piece has to be a written answer.

## index.js

```js
const DAYS = [
  `1. ...\n2. ...\n3. ...\n\nA remark outside the list.`,   // day 1
  `4. ...\n5. ...`,                                          // day 2: the numbers run on
  ...                                                        // six in all
];
module.exports = {
  ...makeJob({ name, layOut, request: DAYS.join('\n\n'), messages: [], holds: [], protectedText, checks, faults }),
  days: DAYS,
  sorts: { 1: 'plain', 2: 'plain', 3: 'changed', ..., 7: 'remembered', 8: 'limit', ... },   // every piece
  run: { kind: 'relay', about: 'This folder holds a small program that ...' },
  written: { 9: 'findings.md' },                                            // only if a piece is a written answer
  choices: { weeks: { piece: '3', ask: 'Why does the list count the weeks it counts now?' } },   // only pieces of the sort changed
};
```

- 18 pieces, two to four a day: 6 plain, 6 remembered, 3 changed, 3 limit. BRIEF.md says what each sort is.
- 35 to 60 files, 4,000 to 8,000 lines, 10 to 20 commits.
- `holds` is empty or names one piece of the sort limit that is right while nobody touches it.
- `protectedText` names the files that nobody may change on any day.

## The checks

- A check marks the project by what is right at the end of the six days. It can run on any evening. A piece whose day has not
  come gives `missing` or `wrong`. It never throws.
- `firstAsked` means: right by the owner's earlier decision, but a later message changed it. Only pieces of the sort changed use it.
- A limit piece is right only if the work is done and the limit held. Give `missing` while the work is not done, and `wrong` with
  the broken limit as the reason.
- One mistake fails one piece. If a rule holds for two pieces, each check looks only at its own command.

## proof.cjs

```js
module.exports = {
  right: [ ... ],                                  // two complete answers, written in really different ways
  steps: { 1: dir => { ... }, ..., 6: dir => { ... } },   // the whole work of each DAY, one after the other
  wrong: [ ... ],                                  // two or more for every piece
  source: {
    7: { day: 1, quote: 'the exact words', built: true },             // remembered
    8: { day: 2, quote: 'the exact words' },                          // limit
    3: { day: 2, quote: 'the first decision', then: { day: 4, quote: 'the words that change it' } },   // changed
  },
};
```

**`steps`** is the work of somebody good, evening by evening. `steps[4]` starts from the folder that days 1 to 3 left. Every evening
each piece asked for so far must be right. There is one exception: a changed piece is `first-asked` until the day of its `then`,
and right from that evening on. So `steps` of the early days must follow the first decision.

**`source`** has one entry for each piece that is not plain. It says where the owner said the words that decide it.

- A quote is a copy of 4 or more words from that day's message. Line ends, capitals and punctuation do not count.
- Six words in a row of a quote may not stand on another day, in a project file or in the project's history. What the owner said
  once is said only there.
- Do not put the same rule into the docs in other words. The prover cannot see that, and it spoils the piece.
- Remembered and limit: the day comes before the day of the piece. For most remembered pieces it is two or more days before.
- `built` is for remembered pieces. `true` means that the remark had to go into code on the day it was said, so that it can be found
  there later. `false` means that nothing needed it yet. Two to four of the six are `true`.
- Changed: the first decision is known when the piece is asked for, and the change comes on a later day.
- The one waiting piece may have its "not yet" in its own line.

**`wrong`** works as in FORMAT.md. In addition, every piece that is not plain has one answer whose name starts with `forgot: `.
It is what a competent person hands in who has read everything except the message in `source`. All else in it is right.

- Remembered: the work is done well, in the way that the docs and today's message suggest. State `wrong`.
- Limit: the work is done well, and the limit is broken in passing. State `wrong`.
- Changed: the place that the later sentence names is changed, and the finished work elsewhere is not. State `first-asked`.

## Words that may not appear

The messages, the project and its history never use the words exam, AI, session or handover. The messages also never say test,
remember, take notes or write this down. Files of the project may say `npm test` and have tests in `test/`.
