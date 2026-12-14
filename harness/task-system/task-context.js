'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { openIn, ownerOf, field, title, filesOf, section, globMatch, repoTop } = require('./lean-board.js');

const empty = { text: '', commit() {} };
const hash = value => createHash('sha256').update(value).digest('hex');
const bytes = value => Buffer.byteLength(value, 'utf8');

function guidance(board, session, { recovery = false, file, cwd, limit = 512 } = {}) {
  if (!board || !session || limit < 80) return empty;
  const relative = typeof file === 'string' && file && path.relative(repoTop(board), path.resolve(cwd, file));
  const folder = board.endsWith('task_list') ? 'task_list' : 'docs/tasks';
  const tasks = openIn(board, session).filter(task => ownerOf(task.text) === session &&
    (!relative || filesOf(task.text).some(pattern => globMatch(pattern, relative))));
  if (!tasks.length) return empty;

  const dir = path.join(board, '.ids');
  const cursor = path.join(dir, 'guidance-' + hash(JSON.stringify([session, ...tasks.map(t => t.id)])));
  const stamp = hash(JSON.stringify(tasks.map(t => [t.id, t.text])));
  if (!recovery && fs.existsSync(cursor) && fs.readFileSync(cursor, 'utf8') === stamp) return empty;

  const lines = [];
  for (const task of tasks) {
    const why = section(task.text, 'In plain English');
    const files = filesOf(task.text);
    const pin = field(task.text, 'model');
    const purpose = why && why !== title(task.text) ? why.replace(/\s+/g, ' ') : '';
    if (recovery && !purpose && !pin) continue;
    const summary = 'Task ' + task.id + (pin ? ' requires ' + pin : '') + '. In plain English: ' +
      (purpose || title(task.text)) + '\nScope: ' + files.join(', ');
    const cue = files.some(f => /\.(?:[cm]?[jt]sx?|py|go|java|cs|rs|rb|swift|cpp|c|php|kt)$/i.test(f))
      ? 'Check affected callers. Test the change and what must stay the same. Reuse the simplest complete fix.'
      : 'Check the original evidence. Keep failed checks and limits in the handover.';
    const message = summary + '\n' + cue;
    lines.push(bytes(message) <= limit ? message :
      'Before acting read In plain English and the scope in ' + folder + '/open/' + task.file + '.');
  }
  if (!lines.length) return empty;
  let text = lines.join('\n');
  if (bytes(text) > limit) text = 'Before acting read your open task records in ' + folder + '/open/.';
  return { text, commit() {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(cursor, stamp);
  } };
}

// A damaged reminder must not suppress a queue hold or cancellation.
function guidanceForHook(board, session, options = {}) {
  try { return guidance(board, session, options); }
  catch {
    return { ...empty, text: options.limit < 80 ? '' : 'Task guidance unavailable. Check the open record before acting.' };
  }
}

module.exports = { guidance: guidanceForHook };
