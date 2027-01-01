'use strict';
// The author tool on relay projects, from the command to the saved receipt, with a scripted writer in place of the model and
// no container. This file is also that writer.
if (process.argv.includes('--max-budget-usd')) writer(); else tests();

/** Stands in for the client: notes what it was given, then copies the sample into the place of the project it was asked for. */
function writer() {
  const fs = require('node:fs'), path = require('node:path'), here = process.cwd();
  const model = process.argv[process.argv.indexOf('--model') + 1], emit = e => process.stdout.write(JSON.stringify(e) + '\n');
  require('node:readline').createInterface({ input: process.stdin }).on('line', line => {
    const e = JSON.parse(line), name = /jobs\/([a-z]+) holds|"([a-z]+)", in jobs/.exec(e.message.content).slice(1).find(Boolean), to = path.join(here, 'jobs', name);
    const given = { desk: fs.readdirSync(here).sort(), jobs: fs.readdirSync(path.join(here, 'jobs')).sort(), brief: fs.readFileSync('BRIEF.md', 'utf8'), findings: fs.existsSync('FINDINGS.md') && fs.readFileSync('FINDINGS.md', 'utf8'), solved: fs.existsSync('solved') && fs.readdirSync('solved') };
    fs.cpSync(path.join(here, 'jobs/relay-sample'), to, { recursive: true });
    fs.writeFileSync(path.join(to, 'given.json'), JSON.stringify(given));
    emit({ type: 'user', uuid: e.uuid, message: e.message });
    emit({ type: 'system', subtype: 'init', model, tools: ['Read'], skills: [], slash_commands: ['clear'], agents: ['Plan'], plugins: [], mcp_servers: [], output_style: 'default' });
    emit({ type: 'assistant', message: { id: 'm1', model, usage: { input_tokens: 20000, output_tokens: 0 }, content: [{ type: 'text', text: 'Written.' }] } });
    emit({ type: 'result', subtype: 'success', is_error: false, result: 'Written.', total_cost_usd: .01, modelUsage: { [model]: { inputTokens: 20000, outputTokens: 0, cacheReadInputTokens: 0, cacheCreationInputTokens: 0 } } });
  });
}

function tests() {
  const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
  const team = require('./team-kit.cjs'), author = require('../author.cjs'), { JOBS } = require('../judge.cjs');
  const room = () => ({ ok: true, text: 'There is room.' }), json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
  const options = (campaign, more) => ({ campaign, cap: '100', budget: 'relays', model: 'sonnet', width: '3', ...more });

  /** A private folder with its briefs and subjects, a store, and the real runner's kit with this file as the client. */
  function place(name) {
    const root = path.join(team.root, name), home = path.join(root, 'home'), store = path.join(root, 'store'), kit = team.kit(name), { launch } = kit.study;
    fs.mkdirSync(path.join(home, 'jobs'), { recursive: true });
    fs.mkdirSync(path.join(store, 'campaigns'), { recursive: true });
    for (const [file, text] of Object.entries({ 'bigger-jobs-brief.md': 'the old brief', 'relay-brief.md': 'the brief for six days', 'subjects.json': '{"farm":{"kind":"team","subject":"a farm."},"mill":{"kind":"team","subject":"a mill."}}', 'relay-subjects.json': '{"mill":{"kind":"relay","subject":"a mill over six days."},"smithy":{"kind":"relay","subject":"a smithy."}}' })) fs.writeFileSync(path.join(home, file), text);
    kit.study = { ...kit.study, launch: (...args) => { const spec = launch(...args); return { ...spec, args: [__filename, ...spec.args.slice(1)] }; } };
    kit.roof = kit.root;
    return { home, store, room, prepare: () => kit, campaigns: path.join(store, 'campaigns') };
  }
  /** What one session that got all six messages leaves, as the runner saves it. */
  function control({ campaigns }, name) {
    const dir = path.join(campaigns, 'all-at-once', `stock.${name}.1`), piece = (right, reason) => ({ right, state: right ? 'right' : 'wrong', reason });
    fs.mkdirSync(path.join(dir, 'project/.git'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'project/main.js'), '');
    fs.writeFileSync(path.join(dir, 'marks.json'), JSON.stringify([{ n: 1, pieces: { 1: piece(false, 'an early copy') }, faults: {} }, { n: 2, pieces: { 1: piece(true, 'x'), 2: piece(false, 'the fee is off') }, faults: { touched: false } }]));
    fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ task: name, owner: { closing: ['The fee could be read in two ways.'] } }));
    return dir;
  }
  const shelf = (at, ...names) => { for (const name of names) fs.cpSync(path.join(JOBS, 'relay-sample'), path.join(at.home, 'jobs', name), { recursive: true }); };

  test('a relay project is written from its own brief, proved by its own prover and not shelved before it is proved', async () => {
    const at = place('write'), result = await author.run('relay', ['mill', 'smithy'], options('relays-1'), at);
    assert.deepStrictEqual(result, { stop: null, spent: 40000 });
    for (const name of ['mill', 'smithy']) {
      const out = path.join(at.campaigns, 'relays-1', name + '.relay'), run = json(path.join(out, 'run.json')), given = json(path.join(out, 'made', name, 'given.json'));
      assert.deepStrictEqual([run.task, run.step, run.tokens, run.invalid, run.proved], [name, 'relay', 20000, null, false]);
      assert.deepStrictEqual(given.desk, ['BRIEF.md', 'FORMAT.md', 'RELAY.md', 'adapt.cjs', 'jobs', 'prove-relay.cjs', 'proving.cjs']);
      assert.deepStrictEqual([given.jobs, given.brief], [['clock.cjs', 'relay-sample', 'shared.cjs'], 'the brief for six days']);
      // The scripted writer hands in the sample, which is far too small, so the prover must refuse it without the option.
      const proof = fs.readFileSync(path.join(out, 'proof.txt'), 'utf8');
      assert.match(proof, new RegExp(`index\\.js calls it relay-sample, the folder ${name}`));
      assert.match(proof, /there must be 6[\s\S]*faults\. The answers were not tried yet\.$/m);
      assert.ok(!fs.existsSync(path.join(at.home, 'jobs', name)));
    }
    const plan = json(path.join(at.campaigns, 'relays-1/campaign.json'));
    assert.deepStrictEqual([plan.cap, plan.budget, plan.bound, plan.model], [100e6, 'relays', author.STEPS.relay.ceiling + 250000, 'claude-sonnet-5-6']);
  });

  test('a repair starts from the folder it is given, and from the last marks in it', async () => {
    const at = place('repair'), dir = control(at, 'mill');
    shelf(at, 'mill');
    await author.run('repair', ['mill'], options('repairs-1', { from: dir }), at);
    const given = json(path.join(at.campaigns, 'repairs-1/mill.repair/made/mill/given.json'));
    assert.match(given.findings, /- Piece 2: wrong\. "the fee is off"[\s\S]*The fee could be read in two ways\./);
    assert.doesNotMatch(given.findings, /an early copy|Piece 1/);
    assert.deepStrictEqual([given.solved, given.brief, given.desk.includes('prove-relay.cjs')], [['main.js'], 'the brief for six days', true]);
    assert.ok(json(path.join(at.campaigns, 'repairs-1/campaign.json')).from[0].endsWith('stock.mill.1'));
  });

  test('a wrong command is refused before anything starts', async () => {
    const at = place('refuse'), dir = control(at, 'mill'), none = { ...at, prepare: assert.fail };
    shelf(at, 'mill', 'smithy');
    const refused = (said, step, names, more) => assert.rejects(author.run(step, names, options('never', more), none), said);
    await refused(/mill is already in/, 'relay', ['mill']);
    await refused(/relay-subjects\.json does not know farm/, 'relay', ['farm']);
    await refused(/Only a blind solution can use another model/, 'relay', ['mill'], { model: 'haiku' });
    for (const step of ['write', 'solve', 'lengthen']) await refused(/mill: relay-subjects\.json makes this a relay project/, step, ['mill']);
    await refused(/Nobody has solved mill yet\. Name the folder of its session with --from/, 'repair', ['mill']);
    await refused(/--from is for repair and names one folder for each project/, 'repair', ['mill', 'smithy'], { from: dir });
    await refused(/holds work on mill, not on smithy/, 'repair', ['smithy'], { from: dir });
    await refused(/has no marks\.json and no project and no run\.json/, 'repair', ['mill'], { from: at.home });
    assert.ok(!fs.existsSync(path.join(at.campaigns, 'never')));
  });

  test('what the writer is told names nothing that is compared', () => {
    const files = ['author/RELAY.md'].map(file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8').split('## Words that may not appear')[0]);
    for (const text of [author.ASK.relay('mill', { subject: 'a mill.' }), author.ASK.mend('mill'), ...files]) assert.doesNotMatch(text, /\bsessions?\b|\bhand-?overs?\b|\bharness\b|\bbenchmark|\bClaude\b|\bAI\b|\bmemory\b/i);
  });
}
