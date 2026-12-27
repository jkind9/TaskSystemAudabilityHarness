'use strict';
const fs = require('node:fs');
const path = require('node:path');
const rules = require('./rules.json');
const { nextFinal } = require('../../discern/tasks.json');
const { MODEL } = require('../../discern/codex.cjs');
const { schedule, choose } = require('../../discern/plan.cjs');

const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const problems = nextFinal.problems.slice(-rules.coding.problems);

function verifyPlan(plan, dev, next, coding, folder) {
  const builds = [dev, next];
  const ids = builds.map(name => plan.arms[name]);
  if (dev !== rules.dev || ids[0] !== 'c423e6bfdc340fa17f584050b0f4f4b2425f33fe' || Object.keys(plan.arms).length !== 2 || ids[0] === ids[1] ||
      ids.some((id, i) => !/^[a-f0-9]{40}$/.test(id) || !id.startsWith(builds[i]))) {
    throw Error('Expected dev and a distinct frozen build at the requested commits.');
  }
  if (!coding && (plan.mode !== 'long' || plan.model !== MODEL || plan.passes !== rules.answers.passes)) {
    throw Error('Wrong analysis campaign, model or pass count.');
  }
  const tasks = coding ? problems.map(id => ({ id })) :
    choose('long', json(path.resolve(folder, '../../index.json')).tasks);
  const passes = coding ? 1 : rules.answers.passes;
  const jobs = schedule(tasks, builds, passes);
  const scheduled = new Map(jobs.map(job => [job.id, job]));
  const expected = (coding ? rules.coding.problems : rules.answers.tasks) * passes * 2;
  if (scheduled.size !== expected || plan.rows.length !== expected || plan.rows.some((row, i) =>
    ['id', 'arm', 'task', 'pass'].some(field => row[field] !== jobs[i][field]))) {
    throw Error('The task list, order or pass count differs from the scheduled comparison.');
  }
  return scheduled;
}

function campaign(folder, dev, next, coding = false) {
  const plan = json(path.join(folder, 'campaign.json'));
  const scheduled = verifyPlan(plan, dev, next, coding, folder);
  const rows = coding ? plan.rows.map(row => json(path.join(folder, row.id, 'run.json'))) :
    json(path.join(folder, 'result.json')).rows;
  for (const row of rows) {
    const job = scheduled.get(row.id);
    if (!job || row.invalid || (coding && row.model !== MODEL) || row.revision !== plan.arms[row.arm] ||
        ['arm', 'task', 'pass'].some(field => row[field] !== job[field])) {
      throw Error('Invalid, duplicate or mismatched receipt ' + row.id);
    }
    if (!coding) checkScore(folder, row);
    scheduled.delete(row.id);
  }
  if (scheduled.size) throw Error('Missing receipts for ' + scheduled.size + ' runs.');
  return { rows, arms: plan.arms };
}

function checkScore(folder, row) {
  const run = json(path.join(folder, row.id, 'run.json'));
  const grade = json(path.join(folder, row.id, 'grade.json'));
  const fields = ['id', 'task', 'arm', 'pass', 'revision', 'invalid', 'tokens', 'tokensPartial'];
  if (fields.some(field => row[field] !== run[field]) || grade.task !== row.task ||
      typeof grade.answered !== 'boolean' || grade.answered !== row.answered ||
      row.score !== (grade.answered ? grade.score : 0)) {
    throw Error('The score table disagrees with the run or grade for ' + row.id);
  }
}

module.exports = { campaign };
