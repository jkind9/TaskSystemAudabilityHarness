'use strict';
// Shortening the instructions must not lose a rule. Each line names a rule no tool can enforce, the text that carries
// it and the file it belongs in. A rule stated twice in one file is a repeat to remove.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { HARNESS, as, ok, repo } = require('./queue-fixture.js');
const CORE = 'core/AGENTS.md', QUEUE = 'queue --help';
function instructions(t) {
  const help = ok(as(repo(t), 'worker', 'queue', '--help'));
  return file => file === QUEUE ? help : fs.readFileSync(path.join(HARNESS, file), 'utf8');
}
const RULES = [
  ['wait for the claim', CORE, /Wait for the claim before editing/], ['one record per piece of work', CORE, /One record per piece of work/],
  ['explain in plain English', CORE, /who could be affected, what could go wrong/], ['only real checks', CORE, /"Not run" is not a check/],
  ['report failed checks', CORE, /including any failed check/], ['widen, do not begin again', CORE, /T files add/],
  ['separate requests', CORE, /separate request mid-task is new work/], ['other sessions\' records', CORE, /Leave another session's records alone/],
  ['take over only when told', CORE, /only when the user says that session ended/], ['records are not hand-edited', CORE, /Do not edit a record by hand/],
  ['wait for the go-ahead', CORE, /then wait for the go-ahead/], ['chat logs', CORE, /Read chat logs only when/],
  ['least code', CORE, /write the least code that works/], ['only what was asked', CORE, /Change only what the request needs/], ['tests from the contract', CORE, /expected outcome from the contract/],
  ['800 lines', CORE, /past 800 lines/], ['comments', CORE, /Comments say why, never what/], ['kept data manifest', CORE, /MANIFEST\.md/],
  ['kept data is never overwritten', CORE, /Never overwrite or delete a file there/], ['run outputs', CORE, /only with the owner's approval/],
  ['plain words', CORE, /Plain words, one idea per sentence/], ['define terms', CORE, /Define any term you made up/], ['closing lines', CORE, /End every session with/],
  ['queue or task', QUEUE, /Say which you chose/], ['owner starts the run', QUEUE, /Start when the owner has authorized the run/], ['only measured numbers', QUEUE, /Never write numbers you did not measure/],
  ['runner needs the owner', QUEUE, /when the owner says you run the queue/], ['record the owner\'s words', QUEUE, /--steer "<owner's words>"/], ['committed results', QUEUE, /starts only once the file is committed/],
  ['stop when finished', QUEUE, /quote that line if it prints none, and stop/], ['repair a stuck queue', QUEUE, /skip or correct each item it names/], ['answer, then carry on', QUEUE, /answer in a few lines, then carry on/],
  ['decide alone', QUEUE, /decide open questions yourself/], ['one retry', QUEUE, /correct it and retry once/],
  ['helpers wait', QUEUE, /waits for its own `begin --from` before writing/], ['advice is not a claim', QUEUE, /give no right to claim/], ['cancelled work', QUEUE, /Stop the job, then finish it `inconclusive`/],
  ['named files', QUEUE, /Add named files only/], ['a proposer does not run', QUEUE, /Do not run experiments, take items or commit/],
];

test('every rule a tool cannot enforce appears once in the instructions', t => {
  const read = instructions(t);
  for (const [name, file, pattern] of RULES) assert.equal(read(file).match(new RegExp(pattern, 'g'))?.length, 1, name + ' in ' + file);
});

test('the working rules point to queue help, which covers handoffs and real commands', t => {
  const read = instructions(t);
  assert.match(read(CORE), /T queue --help/);
  const queue = read(QUEUE);
  assert.match(queue, /--ended .*--owner-confirmed/);
  const commands = queue.split('\n\n')[0];
  for (const file of [CORE, QUEUE]) {
    for (const [, sub] of read(file).matchAll(/\b(?:T|task\.js) queue ([a-z]+)/g)) assert.match(commands, new RegExp('queue ' + sub + '\\b'), file + ': queue ' + sub);
    for (const [, command] of read(file).matchAll(/\b(?:T|task\.js) ([a-z]+)\b/g)) assert.ok(['begin', 'finish', 'files', 'adopt', 'queue', 'next'].includes(command), file + ': ' + command);
  }
});
