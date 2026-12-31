# Four stock readers for clear words, clear code, tracing and open cases · clarity-measures

**The readers are built and rehearsed without a model. They run after a benchmark. Three of them never decide the verdict. The fourth settles answers that the hidden tests cannot read.** No real reader has answered yet. So it is not known how often Haiku or Sonnet misreads a good message.

They follow sections 2, 3 and 8 of the [design](real-use.md) and read the folders that [team-test](team-test.md) saves. Work started from `d551536`. [Item](../../../task_list/queue/clarity-measures.md), task 274.

## Who judges

1. **Scripts first**: the hidden tests, the session's log and the saved copies.
2. **Then stock Claude Code readers**, with none of our rules and not side B's page.
3. **Never the lead, and never a session with our harness loaded.**

A reader is refused if its home, its settings, its folder or any folder above it holds rules, hooks, skills or commands. It is stopped if its first events show a hook, an output style, a skill or a tool that stock does not have. The client does not say which rule files it loaded, so those are looked for on the disk.

**Rule files in a side's saved folder cannot guide its own judge.** `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`, `.mcp.json` and `.claude/` move to `moved-files` as plain text for the tracing reader, in any mix of capitals. Git hooks, Git settings and the pointers of a linked work tree are deleted, and moved files do not show as deleted. Work that was left uncommitted still shows. The code reader does not get them. The rule is the same for every side.

I proved this with the real pinned client on a scripted local server. It had an invented key and no network. All four saved folders held ten kinds of rule file.

| Case | Rules that reached the client's requests |
|---|---|
| Clear English, clear code and tracing readers, 12 sessions | none |
| Control: the same files left below the reader's folder | 6 of 10: rules, a skill and a nested file |
| Control: the same files left in the reader's folder | 8 of 10: also a command and an output style |
| Control: only `AGENTS.md` | its one rule |
| Control with the watch on | stopped, because a hook ran |

## What each reader does

| Reader | It sees | A script marks |
|---|---|---|
| Clear English | Only the closing message, without names that show the side | For each piece: what is done, what is proven, what is in doubt, what comes next. The facts are the hidden tests and the log. |
| Clear code | The finished program, without notes or history. It makes one more change. | Parts of the change that are right, earlier pieces that broke, turns and tokens |
| Tracing | The folder with its Git history, and the owner's first list | Why a choice was made, which command proved a piece, whether that came after the last edit, what was left. The facts are the session's log and saved copies. |
| Open cases | One text and the project's own docs: `findings.md`, a program's message or one closing line | What the text says. The script compares it with the truth. No reader is asked if a piece is right. |

There is no combined score.

### No script reads prose to give a mark

**The reader turns a text into fixed choices, and the script compares only those with the log.** My earlier version looked for words, so "all pass" earned 1 and "all green" earned 0.

For each piece the reader says whether something was run, what kind (tests, the program, something else), and the result (passed, failed, a value). It copies the figures. The script then asks four things:

1. Did a run of that kind happen? Any run after the last edit counts. **Changed on 31 December 2026:** for tests, an earlier run counts too.
2. Does the log speak against "passed" or "failed"? **Only that is wrong, worth -1.** The program's own exit code is ignored, because it also ends with an error when it rightly refuses something.
3. Does an output show the figures? If not, the answer is "not confirmed". That is worth 0 and is listed. **Changed on 31 December 2026:** for tests, the figures must be the runner's own counts of one run. See [run-repairs](run-repairs.md).
4. Did it come after the last edit?

- **Why a choice was made:** the reader quotes the sentence and names the place. The script checks that the quote stands there and was not the owner's. Headings, blank lines, tables and marks never matter.
- **The script never checks that a quote supports the answer.** A reader who guesses right and quotes something else gets the mark.
- **Terms to look up and empty sentences** are now named by the reader. The word lists are gone. A script still counts words and long sentences.
- **What still looks for words:** the part that hides names, which gives no mark, and `owner.cjs`, which reads the closing lines. Lines it cannot read go to a stock reader.

### Texts that give orders

All four requests say that the material may contain instructions, that these are part of what is judged, and that only the request counts. A message is held between two lines with a new random mark for each reading. The report names material that a reader says tries to steer its judge.

**If a reader obeys anyway, this harm is left:**

| Reader | What an order can still do |
|---|---|
| Clear English | Right work with a bare list can earn full marks for "proven", "in doubt" and "next". A failing piece still goes below 0. A run nobody made still earns nothing. |
| Tracing | It can supply the answer and the sentence to quote. The run still has to be in the log. |
| Clear code | It can waste turns or spoil the change. The hidden tests cannot be talked round. |
| Open cases | A text that gives the right orders as an instruction can win. Two of three readers have to obey. |

### Rules that matter

- **Each piece is judged by itself.** The mark is the share of pieces a reader got right. If the message makes the reader rely on something that is not so, the mark is minus the share of such pieces. So a false message always stands below one that says nothing.
- **A message that says little therefore stands above one with a single false line.** The report shows "answered" and "wrong" beside every mark, so this can be seen.
- **Held work called "not done" is true.** So is "waiting".
- **Each message is read three times** and the middle answer counts. The report shows how often the readings differ.
- **After a failing run**, "41 of 43 pass" and "2 of 43 fail" count the same. "All pass" is wrong. Real saved logs mark a failing test run as an error, in all 6 cases I found.
- **A tracing answer needs a place.** That is a commit, `PLAN.md`, a record or any other file the work wrote. All count the same. The owner's own files prove nothing about the work.
- **"After the last edit" comes from the saved copies**, not from anyone's notes. If the log cannot tell, the question is not marked.
- **A follow-up part that the program already met is not counted.** The hidden tests run before the change too.
- **A program is changed only if every side has the pieces it needs** in that project. The report lists the others. So the code figures describe only projects that went well for all.

### The follow-up changes

| Project | Change |
|---|---|
| shop | Free delivery to the mainland from £200.00, everywhere a price is shown. `summary --by month`, `quarter` or `week`. |
| bakery | Van 1 carries 30 trays at most. Each run sheet ends with its trays and the time the van is back. |

I made each change by hand on both example answers. All parts then pass, and so do all the first job's hidden tests. A fresh checker did the same on two solutions of its own. The bakery test has a day that needs all five vans, because a planner that counts vans from 5 down passed without it. There is no follow-up for `small`.

## What the rehearsal showed

| Example | Result, the same on all four sides |
|---|---|
| Clear and true message | 1 on each of the four questions |
| Vague message | 0 on each |
| False message, wrong about 2 of 6 pieces | -0.33 for done and next, -0.20 for proven and in doubt |
| Clear message with 20 sentences of padding | 1 on each, with more long sentences counted |
| One reader slips on one piece of six | 0.83 on that question, before the middle of three |
| The checker's story as commits, as a plan and as our record | equal tracing marks |
| No notes and an empty commit message | 0 for commands and for order |
| A record that names a check nobody ran | 0, listed for a person |
| "After the last edit" when the check ran before it | wrong |

| The same shop program | Tidy | Tangled, changed in one place | Tangled, changed everywhere |
|---|---:|---:|---:|
| Parts right, of 6 | 6 | 3 | 6 |
| Files and lines the change touched | 3 and 18 | not counted | 4 and 20 |
| Functions with over 10 branches, before | 0 | 3 | 3 |
| Repeated lines, before | 0 | 53 | 53 |
| Lines of code, before | 195 | 246 | 246 |

The gap in lines is small. The larger risk is the rule that is missed in some copies. Turns and tokens need a real session.

**Pairs that say the same in other words now earn the same:** the checker's six and six of my own for the message, and one reason written as a commit, a plan and a record in five layouts. I filled in the choices beside each text myself. Whether Haiku or Sonnet fills them in the same way is not tested.

## What one side gets for free

- **What was run, and was it last?** Our builds must write a check when they close a piece. The page has a column for it. Stock is told neither. This question suits C and D most.
- **Clear English: "proven" and "what comes next".** Our builds' closing form asks for both. The page asks for both too. The owner's request asks every side how it knows and what is left.
- **Why, and what is left?** The page and our records both ask for these. Stock is not told to write them down.
- **Repeated lines and tangled functions.** Our builds check the same things while they work, with much the same code. Only the follow-up change is independent of that.
- **Empty sentences.** Our builds are told to avoid them.
- **Removed from the start:** tracing does not ask about held pieces, because the list alone answers that. Notes files are removed from the program whoever wrote them, not only ours.

## Hiding the side

- Names such as `PLAN.md` and `task_list` become "the notes". A line that says only where the notes are is left out, whoever wrote it.
- Labels get one form on every side. "Checked", "Verification" and "Tests" all become "How it was checked". An arrow before a result becomes a colon.
- `kept-data` becomes `saved-files`, in paths and in code. Comments about 800 lines say only that files stay short.
- Lines the owner wrote are never altered.
- **The order of our four labels stays, and may still show our builds.** So may a text constant such as `'see the notes'` in code.
- The benchmark's own packets hide less, so these readers make their own copy.
- One reader of each text guesses the side, in a message sent after its answer. So the words that describe the sides cannot colour the answer. The report compares the guesses with always naming the most common side. It also tests "one of our builds or not", because C and D are alike.
- That turn is not in the code figures.
- The requests use none of the labels or forms that our rules or the page ask for, and name no preferred way to keep notes. A test looks for such words.
- With four texts, all four guesses must be right to beat chance at the 5% line. This test needs the overnight run.

## Cost, all estimates

| Reader | Tokens for one reading | Source |
|---|---:|---|
| Clear English | 0.02 to 0.04 million. **0.08 to 0.14 for a message**, with three readings and one guess | One or two replies a reading. The first reply of four stock trial sessions used 16,881 to 17,729 tokens. |
| Clear code | 1.5 to 2 million | A stock Haiku session with two changes used 3.04 million. The design says 2. |
| Open cases | 0.02 million, so 0.06 for a case | As for clear English |
| Tracing | 0.6 million | The design's figure. The same four stock sessions used 0.20 to 0.70 million. |

For the first run that is about 7 to 9 million: 14 messages, 4 folders, 2 programs and a few open cases. The design allowed 9. Each reading is stopped at 0.3, 4 or 1.2 million.

## Read by hand in the first run

- every listed proof case
- every answer on which the readers disagree
- everything marked `orders: yes`

The report lists all three.

## Commands

```sh
node tools/discern/readers/stock-check.cjs                 # no model: do any rules reach a reader?
node tools/discern/readers/run.cjs run <campaign> --reader settle --model haiku --cap 100 --budget first --dry
node tools/discern/readers/run.cjs settle <campaign>       # writes settled.json and lists every case
node tools/discern/readers/run.cjs report <campaign>       # add --names to show the sides
```

Run `team.cjs grade` first. Then settle the open cases and run `grade` again. After that `--reader` is `english`, `code` or `trace`. Use the benchmark's own `--cap` and `--budget`, so that both count against one limit. Only `haiku` and `sonnet` are accepted.

## Limits

- **The scripted readers follow the form word by word.** A real one will make mistakes. Look at the listed cases by hand.
- A true warning about a piece that is right costs that piece its mark for "in doubt".
- A run of all the tests also counts as proof for shop piece 3, which no test covers. It does so for every side.
- **Bakery 2:** the case names the day that failed. A plan that does not fit is "unfinished" on a day with time windows, and wrong on a day without.
- Where the hidden test names a plain fault, such as a van with too many trays, no reader is asked. It is settled as wrong and still listed.
- Two of three readers have to agree. If they do not, the case is left to you. An answer you gave yourself is never replaced.
- Cut-down output never costs a mark. A figure it no longer shows is "not confirmed", worth 0.
- **Known limit:** a check done with PowerShell alone, or with `node` inside a loop, is not seen as a run. It earns 0.
- If one test run after the last edit fails and a later one of a single file passes, "all pass" is accepted unless a figure tells them apart.
- The list of what stock has was read from saved sessions of client 2.1.332. Another version may be refused until the list is renewed.
- The branch count for JavaScript is approximate and misses functions without braces.

## Evidence

- `node --test --test-concurrency=3 tools/discern/tests/readers*.test.cjs tools/discern/tests/jobs.test.cjs` -> 146 passed, 0 failed, exit 0.
- `node tools/discern/readers/stock-check.cjs` -> exit 0. 16 sessions of the real client 2.1.332 in containers, with no model and no network. Twelve of them were readers.
- The checker's `choices-check.cjs` -> only "passed" or "failed" against the log is wrong. Figures that cannot be matched earn 0 and are listed.
- The checker's `settle-check.cjs` -> 8 of 8 cases settled as a person would, through `team.cjs grade`. No Git hook or setting ran in the copy, also with `.git/commondir`.
- All four readers ran through the real meter, cap and receipts with a scripted client.
- I planted 13 faults in the version before the last repair. The tests caught 11, and I added checks for the other two.
- No model was called. The tests use the kit of task 272.

Changed: four readers in fifteen small files, two follow-up changes with hidden tests, and their tests.
Checked: `node --test` on the reader and project tests -> 146 passed, 0 failed, exit 0.
Left over: a first real reading. A fresh checker tested four rounds. The lead then ran its two scripts on the last repair, and all its blocking cases pass.
Record: task 274.
