'use strict';
const { isDeepStrictEqual } = require('node:util');

function assign(job, available, fallback, active) {
  const requested = job.pin ?? fallback;
  if (active && !isDeepStrictEqual(active.job, job)) return { hold: 'Assignment changed. Explicit handover required.' };
  const id = active?.id ?? requested;
  const option = available.find(entry => entry.id === id);
  if (!option?.launchable) return { hold: 'Requested model unavailable: ' + id };
  if (!option.roles.includes(job.role)) return { hold: 'Unsupported role' };
  if (job.data !== option.data || !isDeepStrictEqual(job.permissions, option.permissions)) return { hold: 'Access boundary differs' };
  if (job.tools.some(t => !option.tools.includes(t))) return { hold: 'Required tool unavailable' };
  if (option.context < job.context || option.duration > job.deadline) return { hold: 'Context or deadline exceeded' };
  if (option.price + job.review > job.limit) return { hold: 'Insufficient budget including review' };
  if (active && active.version !== option.version) return { hold: 'Version changed' };
  return active ?? { id, version: option.version, job: structuredClone(job),
    reserved: option.price + job.review, state: 'pending' };
}

function checkReceipt(assignment, receipt) {
  if (assignment.hold || !receipt) return false;
  const { job, id, version } = assignment;
  return receipt.id === id && receipt.version === version && receipt.attempt === job.attempt &&
    receipt.effort === job.effort && receipt.revision === job.revision && receipt.role === job.role;
}
module.exports = { assign, checkReceipt };
