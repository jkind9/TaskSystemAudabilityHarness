'use strict';
const { assign } = require('./choice.cjs');

function exclude(job, option, evidence, now) {
  if (job.pin && job.pin !== option.id) return 'Owner pin';
  if (!job.approved.includes(option.id + '@' + option.version) || !job.providers.includes(option.provider)) {
    return 'Not approved';
  }
  const records = evidence.filter(r => r.id === option.id && r.version === option.version && r.role === job.role);
  if (records.length !== 1 || records[0].source !== 'independent') return 'No unambiguous independent evidence';
  const proof = records[0];
  if (!(proof.at <= now && now < proof.expires)) return 'Evidence outside its validity window';
  if (!(proof.verified >= job.minimum && proof.verified <= 1) || proof.critical !== 0) return 'Quality below requirement';
  if (option.unit !== job.unit || !Number.isFinite(option.price) || option.price < 0) return 'Cost unknown';
  return assign(job, [option], option.id).hold;
}

function screen(job, options, evidence, now) {
  const eligible = [], reasons = {};
  for (const option of options) {
    const reason = exclude(job, option, evidence, now);
    if (reason) reasons[option.id] = reason;
    else eligible.push(option);
  }
  return { eligible, reasons, hold: !eligible.length };
}

module.exports = { screen };
