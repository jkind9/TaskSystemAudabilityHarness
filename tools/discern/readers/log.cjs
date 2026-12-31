'use strict';
// What a session's log shows: which commands ran, when, and whether a check ran after the last edit. No model.
// Every session has the same log, whatever notes it kept, so no side can score by its own records.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const copies = require('../copies.cjs');

const entries = file => fs.readFileSync(file, 'utf8').split('\n').flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });

/** Every tool call of the lead and its helpers, in order of time. The saved chat holds the helpers; the live log fills any gap. */
function steps(dir) {
  const chat = path.join(dir, 'chat'), calls = new Map();
  const logs = [...(fs.existsSync(chat) ? fs.readdirSync(chat, { recursive: true }).filter(name => name.endsWith('.jsonl')).map(name => path.join(chat, name)) : []), path.join(dir, 'events.jsonl')];
  for (const e of logs.flatMap(entries)) for (const b of Array.isArray(e.message?.content) ? e.message.content : []) {
    const at = Date.parse(e.timestamp || e.receivedAt);
    if (b.type === 'tool_use' && !calls.has(b.id)) calls.set(b.id, { at, command: b.input?.command || '', output: '', edit: /^(?:Edit|MultiEdit|Write|NotebookEdit)$/.test(b.name) ? b.input?.file_path ?? b.input?.notebook_path : null, done: null, ok: null });
    const call = b.type === 'tool_result' && calls.get(b.tool_use_id);
    // The test runner's own counts decide. The client also reports an error when another command in the same call ends
    // badly, as a program does when `Select-Object -First` cuts it off. Behind a filter it may miss a failing test.
    if (call && call.done === null) {
      const output = [b.content].flat().map(part => part?.text ?? part ?? '').join('\n');
      Object.assign(call, { done: at, output, ok: !/^\W*fail [1-9]/m.test(output) && (!b.is_error || /^\W*pass [1-9]/m.test(output)) });
    }
  }
  return [...calls.values()].sort((a, b) => a.at - b.at);
}

/** A command as it is compared: small letters, one kind of slash, no quotes, and paths as from the project folder. */
const tidy = text => text.toLowerCase().replaceAll('\\', '/').replace(/["'`]/g, '').replace(/2>&1/g, '').replace(/(^|[\s=])\S*\/repo\//g, '$1').replace(/(^|\s)\.\//g, '$1')
  .replace(/^\$ ?/, '').replace(/\s+/g, ' ').trim().replace(/^(?:& )?(?:\S*\/)?(node|npm|npx|python)(?:\.exe)?(?= |$)/, '$1');

/** The separate commands on one line. A join inside quotes does not count. */
function parts(command) {
  const found = [''];
  let quote = null;
  let before = '';
  for (const letter of command) {
    const escaped = before === '\\' && /["']/.test(letter);
    before = letter;
    if (!escaped && (quote ? letter === quote : letter === '"' || letter === "'")) quote = quote ? null : letter;
    if (!quote && /[;&|\n]/.test(letter)) found.push('');
    else found[found.length - 1] += letter;
  }
  return found.map(part => part.trim()).filter(Boolean);
}

/** The program runs in one tool call. Words in a commit message, an echo or a note are not runs. A notes tool can run a check for the worker. */
const runs = step => parts(step.command).map(part => /task\.js\b/.test(part) ? / --run (.*)$/.exec(part)?.[1] || '' : part).map(tidy).filter(part => /^(?:node|npm|npx|python) /.test(part));

/** Which files each saved copy changed. */
async function changes(dir) {
  const store = path.join(dir, 'copies.git'), list = await copies.load(store);
  return list.map((copy, i) => ({ at: Date.parse(copy.at), files: i ? spawnSync('git', ['--git-dir=' + store, 'diff-tree', '-r', '--name-only', '-z', list[i - 1].id, copy.id], { encoding: 'utf8', windowsHide: true }).stdout.split('\0').filter(Boolean) : [] }));
}

// The runner looks every 3 seconds. In campaigns before 31 December 2026 one look could wait up to a minute for the hidden
// test, so a copy is this late at most.
const LATE = 60000;
/** Commands that leave the program as it is. */
const QUIET = /^(?:git (?:status|log|diff|show|add|commit)|cat|type|ls|dir|get-content|get-childitem|select-string|grep|head|tail|echo|node main\.js|node --test|npm test)(?= |$)/;
const quiet = step => !step.edit && !/>/.test(step.command.replace(/2>&1|->/g, '')) && parts(step.command).every(part => QUIET.test(tidy(part)));

/** Did this run start after the last change to the files in `about`? 'yes', 'no', or null when the log cannot say. */
function ranAfter(run, list, changed, about) {
  const last = changed.findLast(change => change.files.some(name => about.test(name)));
  if (!last) return null;
  if (run.at >= last.at) return 'yes';
  if (run.done <= last.at - LATE) return 'no';
  const near = list.filter(step => step !== run && step.at >= last.at - LATE && step.at <= last.at && !quiet(step)), edits = near.filter(step => step.edit && about.test(step.edit.replaceAll('\\', '/').split('/repo/').at(-1)));
  if (edits.some(step => step.at > run.at)) return 'no';
  return edits.length && near.every(step => step.edit || step.done < edits.at(-1).at) ? 'yes' : null;
}

module.exports = { changes, ranAfter, runs, steps };
