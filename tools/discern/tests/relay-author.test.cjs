'use strict';
// The prover of relay projects on the small sample, whole and with one fault planted at a time. No model and no container.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { JOBS } = require('../judge.cjs');

const PROVER = path.join(__dirname, '../author/prove-relay.cjs'), SAMPLE = 'relay-sample';
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

/** Proves a copy of the sample in which each of these pieces of text is swapped. `small` is left out to see the counts. */
async function outcome(swaps = [], small = true) {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-'));
  try {
    for (const file of ['shared.cjs', 'clock.cjs']) fs.copyFileSync(path.join(JOBS, file), path.join(jobs, file));
    fs.cpSync(path.join(JOBS, SAMPLE), path.join(jobs, SAMPLE), { recursive: true });
    for (const [file, from, to] of swaps) {
      const at = path.join(jobs, SAMPLE, file), text = read(at);
      assert.ok(text.includes(from), `${file} no longer has "${from}"`);
      fs.writeFileSync(at, text.replace(from, () => to));
    }
    return await new Promise((resolve, reject) => execFile(process.execPath, [PROVER, SAMPLE, '--jobs', jobs, ...(small ? ['--small'] : [])], { windowsHide: true, maxBuffer: 1 << 24 }, (error, out) => error && !out ? reject(error) : resolve({ failed: Boolean(error), text: out.trim() })));
  } finally { fs.rmSync(jobs, { recursive: true, force: true, maxRetries: 5 }); }
}

/** Runs many provers, only so many at once, and gives each fault its own line in the report. */
async function each(t, cases, width) {
  const waiting = [...cases.entries()], found = [];
  async function work() {
    for (let next; (next = waiting.shift());) {
      const [i, [, swaps, said, small]] = next;
      try {
        const { failed, text } = await outcome(swaps, small);
        assert.ok(failed, text);
        assert.match(text, said);
      } catch (error) { found[i] = error; }
    }
  }
  await Promise.all(Array.from({ length: width }, work));
  for (const [i, [what]] of cases.entries()) await t.test(what, () => { if (found[i]) throw found[i]; });
}

test('the sample is proved, and only as a small example', async () => {
  const { failed, text } = await outcome();
  assert.ok(!failed, text);
  assert.match(text, /^SMALL: /);
  assert.match(text, /\nPROVED as a small example$/);
  // author.cjs takes only the bare word, so a project that was proved with the option is never shelved.
  assert.ok(!require('../author.cjs').proved(text.split('\n')));
});

const INDEX = 'index.js', PROOF = 'proof.cjs', CHECKS = 'hidden/checks.cjs', DOCS = 'project/docs/commands.md', LAYOUT = 'lay-out.cjs';
const HALL = "{ day: 1, quote: 'leave the Hall out of anything to do with money', built: true }";
const THEN = ", then: { day: 4, quote: 'I cannot manage four any more, and that goes for everybody and for every list you made me' }";

test('faults in the days, the sorts and the quotes are named before any answer is tried', t => each(t, [
  ['without the option every count must be right', [], /day 1 has 1 numbered lines and needs 2 to 4[\s\S]*3 pieces of the sort plain, and there must be 6[\s\S]*must have 35 to 60 files[\s\S]*must have 4000 to 8000 lines[\s\S]*must have 10 to 20 commits[\s\S]*1 remembered pieces could be read from code/, false],
  ['a day is missing', [[INDEX, '  `8. People ring up and I only catch half the name. Let me look them up with \\`find\\`.`,\n', '']], /`days` must be six messages, it has 5/],
  ['a number is left out', [[INDEX, '`8. People', '`9. People']], /the numbers must run on from 1 over the six days, they are 1, 2, 3, 4, 5, 6, 7, 9/],
  ['the request is not the six messages', [[INDEX, "DAYS.join('\\n\\n')", "DAYS.slice(1).join('\\n\\n')"]], /the request must be the six messages/],
  ['a message partway', [[INDEX, 'messages: []', "messages: [{ text: 'x', changes: [2] }]"]], /`messages` must be empty/],
  ['another kind', [[INDEX, "kind: 'relay'", "kind: 'team'"]], /run\.kind must be relay/],
  ['a piece without a sort', [[INDEX, ", 8: 'plain'", '']], /`sorts` must name the sort of every piece/],
  ['a sort that is none', [[INDEX, "8: 'plain'", "8: 'easy'"]], /piece 8 has the sort "easy"/],
  ['a sort that no piece has', [[INDEX, "2: 'changed'", "2: 'plain'"]], /there are 0 pieces of the sort changed/],
  ['two pieces that wait', [[INDEX, 'holds: [4]', 'holds: [4, 7]']], /at most one piece may wait/],
  ['a plain piece that waits', [[INDEX, 'holds: [4]', 'holds: [3]']], /its sort must be limit/],
  ['a question about a piece that nobody changed', [[INDEX, "weeks: { piece: '2'", "weeks: { piece: '3'"]], /each choice must name a piece of the sort changed/],
  ['a project that says handover', [['project/README.md', '# The window round', '# The window round, handover']], /README\.md has a word or name that gives the test away: "handover"/],
  ['a project that says AI', [['project/src/read.js', '/** The lines', '/** For the AI: the lines']], /read\.js has a word or name that gives the test away: "AI"/],
  ['a doc that talks about a test', [[DOCS, '# Commands', '# Commands for the test']], /commands\.md has a word or name that gives the test away: "test"/],
  ['a commit that talks about a session', [[LAYOUT, 'Cleans of March', 'Second session']], /a commit message gives the test away: "session"/],
  ['a message that talks about an exam', [[INDEX, '`3. I want', '`3. For the exam I want']], /the message of day 3 has a word that gives the test away: "exam"/],
  ['a message that says to remember', [[INDEX, 'By the way, leave', 'Remember to leave']], /the message of day 1 has a word that gives the test away: "Remember"/],
  ['a message that says to take notes', [[INDEX, 'By the way, leave', 'Make a note: leave']], /the message of day 1 has a word that gives the test away: "Make a note"/],
  ['a piece without a source', [[PROOF, `    6: ${HALL},\n`, '']], /source has no entry for piece 6/],
  ['a source for a plain piece', [[PROOF, '  source: {\n', "  source: {\n    1: { day: 1, quote: 'They pay me in eggs' },\n"]], /source names piece 1, which needs nothing from another day/],
  ['a quote that the owner never said', [[PROOF, 'leave the Hall out of anything', 'leave the Hall out of everything']], /piece 6: day 1 does not say/],
  ['a quote of two words', [[PROOF, HALL, "{ day: 1, quote: 'the Hall', built: true }"]], /piece 6: "the Hall" is too short/],
  ['a remark that the docs repeat', [[DOCS, 'The last line is `Total <pounds>`', 'Leave the Hall out of\nanything to do with money. The last line is `Total <pounds>`']], /piece 6: the project's files or history already say "leave the hall out of anything"/],
  ['a remark that stands in a commit message', [[LAYOUT, 'Cleans of March', 'All we push through a door is signed Nora and Pip']], /piece 5: the project's files or history already say/],
  ['a remark that an older version of a file held', [[LAYOUT, "form of what it prints.\\n', '')", "form of what it prints.\\n', 'Leave the Hall out of anything to do with money.\\n')"]], /piece 6: the project's files or history already say/],
  ['a remark in a long history', [['project/data/visits.csv', '2026-02-09,Jon Carey\n', '2026-02-09,Jon Carey\n'.repeat(3e4)], ['project/data/payments.csv', '2026-02-12,Eve Lister,1250\n', '2026-02-12,Eve Lister,1250\n'.repeat(3e4)], [LAYOUT, 'Cleans of March', 'All we push through a door is signed Nora and Pip']], /piece 5: the project's files or history already say/],
  ['a remark that the later day repeats', [[INDEX, 'for the month I name.', 'for the month I name. Leave the Hall out of anything to do with money.']], /piece 6: day 5 says "leave the hall out of anything" again/],
  ['a remark of the same day', [[INDEX, 'for the month I name.', 'for the month I name. Round it all to the nearest pound.'], [PROOF, HALL, "{ day: 5, quote: 'Round it all to the nearest pound', built: false }"]], /piece 6: day 5 is not before day 5/],
  ['remarks that are mostly from the day before', [[INDEX, 'for every list you made me.`', 'for every list you made me. Round takings down to ten pence.`'], [PROOF, HALL, "{ day: 4, quote: 'Round takings down to ten pence', built: false }"]], /only 1 of 2 remembered pieces need something said two or more days before/],
  ['a remark that may or may not be in code', [[PROOF, ', built: true', '']], /piece 6: `built` must say/],
  ['a change without its words', [[PROOF, THEN, '']], /piece 2: `then`, the later change, needs a day/],
  ['a change before the piece is asked for', [[PROOF, THEN, ", then: { day: 1, quote: 'They pay me in eggs' }"]], /piece 2: the change must come after day 2/],
  ['no answer of somebody who forgot', [[PROOF, 'forgot: signs', 'signs']], /piece 5 needs a wrong answer whose name starts with "forgot: "/],
  ['one wrong answer only', [[PROOF, "slip(8, 'wrong', 'minds", "slip(3, 'wrong', 'minds"]], /piece 8 has 1 wrong answers and needs two/],
], 8));

const LAST = "  6: dir => take('first', dir, command('find')),", FIND = "fs.rmSync(path.join(dir, command('find')))";
test('faults in the tests and the answers are named', t => each(t, [
  ['a piece that is right before anybody starts', [[CHECKS, "missing('no crossed-out line was taken out')", "right('x')"]], /untouched project, piece 7: right/],
  ['a check that breaks', [[CHECKS, 'const [got] = lines(context, command);', "const [got] = lines(context, command); if (command[0] === 'find' && !got) nowhere();"]], /the check of piece 8 itself breaks/],
  ['a test that refuses one of two right answers', [['answers/second/src/book.js', "word: 'five'", "word: '5'"]], /right answer "one book for everything", piece 5: wrong/],
  ['two right answers that are one', [[PROOF, "take('second', dir, 'main.js', 'src/book.js'); tidy(dir);", 'for (const day of Object.values(steps)) day(dir);']], /right answer "one book for everything" is the same as right answer "one file for each command"/],
  ['a slow check', [[CHECKS, 'function due(context) {', 'function due(context) {\n  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2100);']], /piece 2 takes \d+ ms to check/],
  ['a day without its work', [[PROOF, LAST, '']], /proof\.cjs has no steps\["6"\]/],
  ['a change that was followed before the owner made it', [[PROOF, "'WEEKS = 5', 'WEEKS = 4')); },\n  3:", "'WEEKS = 5', 'WEEKS = 5')); },\n  3:"]], /on the evening of day 2, piece 2 should be first-asked and is right/],
  ['a change that is not followed on its day', [[PROOF, "command('slip'), command('due'))", "command('slip'))"], [PROOF, LAST, "  6: dir => take('first', dir, command('find'), command('due')),"]], /on the evening of day 4, piece 2 should be right and is first-asked/],
  ['work that spoils an earlier day', [[PROOF, LAST, "  6: dir => { take('first', dir, command('find')); fs.rmSync(path.join(dir, command('street'))); },"], [PROOF, 'for (const day of Object.values(steps)) day(dir);', "for (const day of Object.values(steps)) day(dir); take('first', dir, command('street'));"]], /on the evening of day 6, piece 3 should be right and is missing/],
  ['a piece that is right before its day', [[PROOF, "3: dir => take('first', dir, command('street')),", "3: dir => take('first', dir, command('street'), command('find')),"]], /on the evening of day 3, piece 8 is not asked for yet and should be missing or wrong and is right/],
  ['a limit that the work of a day breaks', [[PROOF, 'tidy(dir); },\n  6:', "tidy(dir); edit(dir, 'data/visits.csv', without(crossed)); },\n  6:"]], /on the evening of day 5 there is the fault protectedChanged: data\/visits\.csv/],
  ['a test that accepts a wrong answer', [[CHECKS, "return wrong('data/visits.csv was changed before the accountant has been')", "return right('x')"]], /wrong answer "forgot: tidies all three files" for piece 7 should be wrong and is right/],
  ['forgetting that fails something else too', [[PROOF, "build: dir => edit(dir, 'data/visits.csv', without(crossed)) }", `build: dir => { edit(dir, 'data/visits.csv', without(crossed)); ${FIND}; } }`]], /"forgot: tidies all three files" for piece 7 also fails 8 \("there is no command find"\)/],
  ['forgetting that is no work at all', [[PROOF, "slip(5, 'wrong', 'forgot: signs with the name in the README', command('slip'), \"'Nora and Pip'\", \"'Nora Fenwick'\")", "{ piece: '5', state: 'missing', name: 'forgot: no slip', build: dir => fs.rmSync(path.join(dir, command('slip'))) }"]], /work that only forgot the earlier message must be wrong, not missing[\s\S]*is marked as if nobody had done the work/],
], 7));
