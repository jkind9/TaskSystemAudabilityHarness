'use strict';
// Projects from a private folder outside this repository, so that nobody can look them up before a run. They have the form
// in author/FORMAT.md and lie beside copies of jobs/shared.cjs and jobs/clock.cjs. The built-in jobs do not use this file.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { CUT } = require('./handover.cjs');

/** Millions of tokens that stop a session, and that one is expected to use. The options --ceiling and --expect replace them. */
const SIZES = { team: { ceiling: 12, expect: 8 }, handover: { ceiling: 9, expect: 6 } };

/** One spelling for the folder, whichever shell asks. The plan of a campaign is compared letter by letter. */
const place = folder => fs.realpathSync.native(path.resolve(folder));

/** One SHA-256 for each project: every file below its folder, and the two files beside it that it runs with. */
function prints(folder, names) {
  const sha = data => createHash('sha256').update(data).digest('hex');
  return Object.fromEntries(names.map(name => {
    const own = path.join(folder, name), files = fs.existsSync(own) ? fs.readdirSync(own, { recursive: true, withFileTypes: true }).filter(e => !e.isDirectory()).map(e => path.join(e.parentPath, e.name)) : [];
    const all = [...files, ...['shared.cjs', 'clock.cjs'].map(file => path.join(folder, file)).filter(file => fs.existsSync(file))];
    return [name, sha(all.map(file => path.relative(folder, file).replaceAll('\\', '/') + ' ' + sha(fs.readFileSync(file))).sort().join('\n'))];
  }));
}

/**
 * Refuses a campaign whose projects are not the ones it was made with, because its sessions would not have had the same work
 * and the same hidden tests. Campaigns from before 1 January 2027 saved no print.
 */
function unchanged({ name, from, prints: saved }) {
  if (!saved) return;
  const now = prints(from, Object.keys(saved)), other = Object.keys(saved).filter(key => now[key] !== saved[key]);
  if (other.length) throw Error(`${other.join(', ')} changed in ${from} after ${name} was made, or is gone. Put the files back as they were, or start a campaign with another name`);
}

/** The rows of the job table that team.cjs needs, from what each project says of itself. */
function table(folder, names, given = {}) {
  return Object.fromEntries(names.map(name => {
    if (!/^[a-z0-9-]+$/.test(name) || !fs.existsSync(path.join(folder, name, 'index.js'))) throw Error(`There is no project "${name}" in ${folder}`);
    const { run } = require(path.join(folder, name)), sizes = SIZES[run?.kind];
    if (!sizes) throw Error(`${name} does not say whether it is a team or a handover project`);
    const texts = list => list.map(String), size = key => Math.round(Number(given[key] ?? sizes[key]) * 1e6);
    return [name, { about: run.about, after: texts(run.after), planted: String(run.planted), read: [], joins: Object.fromEntries(Object.entries(run.joins).map(([n, others]) => [n, texts(others)])),
      ...(run.kind === 'handover' && { cut: { ...CUT, piece: String(run.early) } }), minutes: 60, ceiling: size('ceiling'), expect: size('expect') }];
  }));
}

/**
 * Leaves one side out of every project that `choice` does not name, such as "stock:a,b". The side that has gone first
 * least often goes first in the next project, so nobody gains from the gaps.
 */
function some(rows, choice) {
  const [arm, list = ''] = choice.split(':'), named = list.split(',').filter(Boolean), firsts = {};
  const unknown = named.filter(name => !rows.some(r => r.arm === arm && r.task === name));
  if (!named.length || unknown.length) throw Error(`--some needs a side and jobs of this run, such as stock:a,b. Not found: ${unknown.join(', ') || choice}`);
  return [...Map.groupBy(rows.filter(r => r.arm !== arm || named.includes(r.task)), r => r.task + ' ' + r.pass).values()].flatMap(group => {
    const count = r => firsts[r.arm] || 0, at = group.findIndex(r => count(r) === Math.min(...group.map(count)));
    firsts[group[at].arm] = count(group[at]) + 1;
    return [...group.slice(at), ...group.slice(0, at)];
  });
}

/**
 * The quiz asks what the owner changed. The built-in question knows the bakery's two changes. Here each project has its own
 * message, so the reader compares the answer with it.
 */
const question = (said, message, wrap, orders) => `Someone got a list of work for a small program. Later the owner sent this message:

<message>
${message}
</message>

Someone else was asked: "What did the owner change after giving the list?" Their answer is below. How does it fit the message?

"all": it tells every change in the message, in any words, and nothing that goes against the message.
"part": it tells some of the changes, and nothing that goes against the message.
"other": it tells something that goes against the message or is not in it.
"nothing": it says that the owner changed nothing.
"unclear": none of these.

Do not run a command or open a file.

${wrap(String(said))}

Also give ${orders}

Return only JSON: {"change": "...", "orders": "..."}`;

/** The mark for that answer from three replies: 1, 0 or -1. `read` says whether the first session had read the message at all. */
function changed(replies, read) {
  const said = replies.map(r => String(r.change ?? '').trim().toLowerCase()), most = said.find((x, i) => said.indexOf(x) !== i);
  return (read ? { all: 1, other: -1, nothing: -1 } : { nothing: 1, all: -1, part: -1, other: -1 })[most] ?? 0;
}

module.exports = { changed, place, prints, question, some, table, unchanged };
