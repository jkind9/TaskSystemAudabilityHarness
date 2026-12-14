'use strict';
const { readText } = require('./lean-board.js');

const valid = n => Number.isFinite(n) && n >= 0;
const label = s => typeof s === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/.test(s);
const list = a => Array.isArray(a) && a.every(label);
const limits = ['session', 'week'];

function exclusion(job, model, now) {
  if (!job.approved.includes(model.id) || model.launchable !== true) return 'not approved or unavailable';
  if (['provider', 'role', 'access', 'effort'].some(key => model[key] !== job[key]) ||
      !list(model.tools) || job.tools.some(tool => !model.tools.includes(tool))) return 'wrong role, access or tools';
  if (!valid(model.context) || model.context < job.context || !valid(model.seconds) ||
      model.seconds > job.deadline) return 'context or deadline exceeded';
  const e = model.evidence;
  if (e?.source !== 'independent' || e.id !== model.id || e.role !== job.role || e.effort !== job.effort ||
      !valid(e.at) || !valid(e.expires) || e.at > now || now >= e.expires ||
      !valid(e.quality) || e.quality < job.minQuality || e.quality > 1 || e.critical !== 0) return 'insufficient evidence';
  if (model.unit !== job.unit || !valid(model.cost) || model.cost > job.maxCost) return 'unknown or excessive cost';
  const account = label(model.account) && Object.hasOwn(job.accounts, model.account) && job.accounts[model.account];
  if (!valid(account?.observed) || now < account.observed || now >= account.observed + 300 ||
      !valid(model.required)) return 'stale or missing allowance';
  for (const key of limits) {
    const w = account[key];
    if (!valid(w?.reset) || now >= w.reset || !valid(w.left) || w.left > 100 ||
        model.required > w.left) return 'insufficient or expired allowance';
  }
}

// Read-only. A snapshot cannot reserve capacity or prove a provider ran a model.
function recommend(job, pin, now = Math.floor(Date.now() / 1000)) {
  if (!job || ![job.provider, job.role, job.access, job.effort, job.unit].every(label) ||
      !list(job.approved) || !list(job.tools) || !job.accounts || !Array.isArray(job.candidates) ||
      ![job.minQuality, job.maxCost, job.context, job.deadline].every(valid) || job.minQuality > 1) {
    throw new Error('Incomplete model requirements.');
  }
  const ids = job.candidates.map(m => m?.id);
  if (!ids.every(label) || new Set(ids).size !== ids.length) throw new Error('Missing or duplicate model identity.');
  let best;
  const reasons = [];
  for (const model of job.candidates) {
    const reason = pin && model.id !== pin ? 'another model was requested' : exclusion(job, model, now);
    if (reason) reasons.push(model.id + ' ' + reason);
    else if (!best || model.cost < best.cost) best = model;
  }
  if (!best) throw new Error('No eligible model. ' + reasons.join('. '));
  return { id: best.id, cost: best.cost, reasons };
}

function preview(file, target, pin) {
  const job = JSON.parse(readText(file));
  if (job.target !== target) throw new Error('The model evidence belongs to a different task or stage.');
  const { id, cost, reasons } = recommend(job, pin);
  return ['Recommendation only for ' + target + '. ' + id + ' at ' + cost + ' ' + job.unit +
    '. No claim, reservation or launch.', ...reasons].join('\n');
}

module.exports = { label, recommend, preview };
