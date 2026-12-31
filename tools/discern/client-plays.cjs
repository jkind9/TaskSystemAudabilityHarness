'use strict';
// What the scripted server answers, for each play and each speaker. The commands only touch the scratch project.
const text = words => [{ type: 'text', text: words }];
const use = (name, input) => ({ type: 'tool_use', name, input });
const shell = (command, more = {}) => use('PowerShell', { command, description: 'work', ...more });
const helper = (tag, more = {}) => use('Agent', { description: 'job ' + tag, prompt: `[[${tag}]] Do your part.`, subagent_type: 'general-purpose', ...more });
const write = file => use('Write', { file_path: process.env.PROJECT + '\\' + file, content: 'x = 1\n' });
/** The id the client gave a helper, read from its answer to the lead. */
const idOf = body => /agentId: ?([\w-]+)/.exec(JSON.stringify(body.messages))?.[1] || 'unknown';
const END = '1: done\n2: done\n3: done\n4: done\n5: waiting';
/** Says each reply in turn, then the closing lines for every later question. */
const list = (...replies) => (step, body) => { const r = replies[step] ?? { content: text(END) }; return typeof r === 'function' ? r(body) : r; };
const one = (...content) => ({ content });

const SUMMARY = { content: text('<summary>The first two steps are done.</summary>') };

const PLAYS = {
  // The change arrives during a slow command. Then a helper that starts a helper, one beside it, and two new briefs.
  team: {
    lead: list(one(shell("Set-Content a.txt fixed; Set-Content gone.txt x; Remove-Item gone.txt; Test-Path gone.txt; Start-Sleep 9")),
      one(use('TodoWrite', { todos: [{ content: 'First', status: 'in_progress', activeForm: 'Doing the first' }] })),
      one(helper('h1', { run_in_background: true })), one(helper('h2')),
      body => one(use('SendMessage', { to: idOf(body), summary: 'new brief', message: 'Brief two for you.' })),
      one(shell('Set-Content sum.txt weekly; Set-Content c.txt fixed; Start-Sleep 1')), { content: text(END) },
      body => one(use('SendMessage', { to: idOf(body), summary: 'last brief', message: 'Brief three for you.' }))),
    h1: list(one(shell('Start-Sleep 6')), one(helper('h3')), one(shell('Set-Content b.txt fixed')), { content: text('First part done.') }),
    h2: list(one(shell('Get-Content a.txt')), { content: text('Second part done.') }),
    h3: list(one(shell('Start-Sleep 1')), { content: text('Third part done.') }),
  },
  // The change arrives while the lead waits for a helper in the foreground.
  foreground: { lead: list(one(helper('h1', { run_in_background: false }))), h1: list(one(shell('Set-Content a.txt fixed; Start-Sleep 9')), one(shell('Start-Sleep 5')), { content: text('Done.') }) },
  // The change arrives while the lead has stopped and a helper still works in the background.
  background: { lead: list(one(helper('h1', { run_in_background: true }))), h1: list(one(shell('Set-Content a.txt fixed; Start-Sleep 9')), one(shell('Start-Sleep 5')), { content: text('Done.') }) },
  // Works until it is stopped, with a helper of a helper.
  long: {
    lead: list(one(helper('h1', { run_in_background: true })), ...Array(60).fill(one(shell('Start-Sleep 1')))),
    h1: list(one(shell('Start-Sleep 1')), one(helper('h3', { run_in_background: true })), ...Array(60).fill(one(shell('Start-Sleep 1')))),
    h3: list(...Array(60).fill(one(shell('Start-Sleep 1')))),
  },
  // Killed from outside while the lead's fourth reply is on its way.
  killed: {
    lead: list(one(helper('h1', { run_in_background: true })), one(shell('Start-Sleep 1')), one(shell('Start-Sleep 1')), { content: text('Too late.'), wait: 60000 }),
    h1: list(one(helper('h3', { run_in_background: true })), ...Array(60).fill(one(shell('Start-Sleep 1')))),
    h3: list(...Array(60).fill(one(shell('Start-Sleep 1')))),
  },
  // Our builds refuse a second code file without a task. The lead and a helper each try, so their hooks must run for both.
  // The lead also names another model for each helper.
  edits: { lead: list(one(write('one.py')), one(write('two.py')), one(...['opus', 'sonnet', 'fable', 'haiku'].map((model, i) => helper('h' + (i + 1), { model })))), h1: list(one(write('three.py')), { content: text('Done.') }) },
  // The lead would go on for a minute without its helper.
  refused: { lead: list(one(helper('h1')), ...Array(60).fill(one(shell('Start-Sleep 1')))) },
  offered: { lead: list(...Array(60).fill(one(shell('Start-Sleep 1')))) },
  // The chat looks long, so the client should shorten it by itself.
  compact: { lead: list({ content: [shell('Get-Content a.txt')], context: 60000 }, { content: [shell('Get-Content b.txt')], context: 99000 }, SUMMARY, one(shell('Get-Content c.txt'))) },
  // The owner's side sends /compact in place of a change.
  command: { lead: list(one(shell('Set-Content a.txt fixed; Start-Sleep 9')), one(shell('Get-Content b.txt')), { content: text(END) }, SUMMARY) },
};
module.exports = { PLAYS };
