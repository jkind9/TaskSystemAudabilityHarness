'use strict';
// How many other sessions ran beside each one. Company on the same PC can slow a session, so minutes are only
// compared between sessions that had the same amount of it.
const fs = require('node:fs');
const path = require('node:path');

// A session loses some of its company while the first ones are still being set up, or when the last ones run out.
const FULL = .9;

/** Follows the sessions of one campaign. `width` is how many run at once. */
function follow(width, now = Date.now) {
  const running = new Map();
  let last = now();
  function pass() {
    const time = now() - last, others = running.size - 1;
    last += time;
    for (const r of running.values()) { r.time += time; r.others += others * time; r.full += others === width - 1 ? time : 0; }
  }
  return {
    start(id) { pass(); running.set(id, { time: 0, others: 0, full: 0 }); },
    /** The mean number of others, the full number, and the share of its time it had the full number. */
    end(id) {
      pass();
      const { time, others, full } = running.get(id);
      running.delete(id);
      return { mean: time ? Number((others / time).toFixed(2)) : 0, full: width - 1, share: time ? Number((full / time).toFixed(3)) : 0 };
    },
  };
}

const FILE = 'company.json';
const save = (dir, company) => fs.writeFileSync(path.join(dir, FILE), JSON.stringify(company) + '\n');
/** A queue's items sit in folders inside their session's. Campaigns from before 30 December 2026 saved nothing. */
function load(dir) {
  const file = [dir, path.dirname(dir)].map(d => path.join(d, FILE)).find(f => fs.existsSync(f));
  return file && JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Tells which of these sessions may be compared on time. Sessions from an older log count as before. */
function comparable(rows) {
  const full = Math.max(...rows.map(r => r.company?.full ?? 0));
  return r => !r.company || r.company.full === full && r.company.share >= FULL;
}

module.exports = { follow, save, load, comparable, FULL };
