'use strict';
const known = value => Number.isFinite(value) && value >= 0;
function assess({now,pools,ledger},job,worker,pin) {
  const {id,pool,forecast} = worker;
  const result = {id, pool, cents:worker.cents};
  const reject = reason => ({...result,reason});
  if (pin && pin !== id) return reject('pinned');
  if (!job.approved.includes(id) || worker.boundary !== job.boundary) return reject('permission');
  if (!worker.graded || !(worker.validUntil > now) ||
      ['role','risk','effort'].some(k=>worker[k] !== job[k])) return reject('quality');
  if (!(worker.context >= job.context) || job.tools.some(tool=>!worker.tools.includes(tool))) return reject('tools');
  if (!known(worker.duration) || now + worker.duration > job.until) return reject('deadline');
  if (!known(worker.cents) || worker.cents > job.cents) return reject('spend');
  if (!known(forecast) || job.review && !worker.includesReview) return reject('forecast');
  const p = pools[pool];
  if (!p || !known(p.at) || !p.required.length || p.required.length !== p.windows.length ||
    new Set(p.required).size !== p.required.length) return reject('snapshot');
  const windows = p.required.map(key=>p.windows.find(w=>w.id===key));
  if (windows.some(w=>!w || !known(w.reset) ||
    [w.used,w.held,w.reserve].some(n=>!known(n) || n>100))) return reject('window');
  result.age = now - p.at;
  result.refresh = Math.min(p.at+300,...windows.map(w=>w.reset));
  if (result.age < 0 || now >= result.refresh) return reject('refresh now');
  const pending = Object.entries(ledger).filter(([key,r])=>r.pool===pool &&
    !(r.settled && p.reflected.includes(key))).reduce((sum,[,r])=>sum+r.points,0);
  result.room = windows.map(w=>100-w.used-w.held-w.reserve-pending-forecast);
  result.minimum = Math.min(...result.room);
  if (result.minimum < 0) return reject(windows[result.room.indexOf(result.minimum)].id);
  return result;
}

// One synchronous reservation per attempt. External holds exclude this ledger.
function decide(state, job, policy='off') {
  const reservation = JSON.stringify([job.id,job.attempt]);
  const detail = {version:1, policy, task:job.id, rev:job.rev, role:job.role, effort:job.effort, choice:null};
  if (!['room','fixed','eligible','cost'].includes(policy)) return {...detail,reason:'disabled'};
  const prior = state.ledger[reservation];
  if (prior) return prior.intent === JSON.stringify(job) ? prior.decision : {...detail,reason:'attempt conflict'};
  if (job.active && job.pin && job.pin !== job.active) return {...detail, reason:'pin conflict'};
  const pin = job.active || job.pin || (policy==='fixed' && job.approved[0]);
  const trace = state.options.map(w=>assess(state,job,w,pin));
  const eligible = trace.filter(r=>!r.reason);
  if (policy==='room') eligible.sort((a,b)=>b.minimum-a.minimum || a.cents-b.cents);
  if (policy==='cost') eligible.sort((a,b)=>a.cents-b.cents);
  if (!eligible.length) return {...detail,trace,reason:'hold'};
  const {id,pool} = eligible[0];
  const decision = {...detail,trace,choice:id,reservation,reason:policy,actual:null,costKnown:false};
  const points = state.options.find(w=>w.id===id).forecast;
  state.ledger[reservation] = {decision, intent:JSON.stringify(job),pool,points};
  return decision;
}
function settle(state, reservation, receipt) {
  const r = state.ledger[reservation];
  if (!r || r.settled || !known(receipt.points) || receipt.model !== r.decision.choice ||
      receipt.effort !== r.decision.effort) return false;
  r.points = receipt.points;
  r.settled = true;
  r.decision.actual = receipt.model;
  r.decision.costKnown = known(receipt.cents);
  return true;
}
module.exports = {decide,settle};
