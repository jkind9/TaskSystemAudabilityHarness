'use strict';
const { assign, checkReceipt } = require('./choice.cjs');

function plan(job, stage, models, fallback, prior) {
  if (job.pin && stage.pin && stage.pin !== job.pin) return { hold: 'Conflicting owner choices' };
  return assign({ ...job, ...stage, pin: stage.pin ?? job.pin }, models, fallback, prior);
}
function claim(entry, worker) {
  if (entry.hold || entry.state !== 'pending') throw new Error('No pending assignment');
  return { ...entry, worker, state: 'running' };
}
function transfer(entry, nextWorker, approvedWorker) {
  if (entry.state !== 'running' || entry.worker !== approvedWorker) throw new Error('Handover needs approval for the current worker');
  return { ...entry, worker: nextWorker, history: [...(entry.history || []), entry.worker] };
}
function accepts(entry, worker, receipt) {
  return entry.state === 'running' && entry.worker === worker && checkReceipt(entry, receipt);
}
module.exports = { plan, claim, transfer, accepts };
