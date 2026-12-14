'use strict';
const { screen } = require('./eligibility.cjs');
const { reserve, room } = require('./allowance.cjs');

function route(policy, job, models, proof, state, now) {
  const { eligible, reasons } = screen(job, models, proof, now);
  const choices = [];
  for (const model of eligible) {
    if (policy === 'fixed' && model.id !== (job.pin ?? job.default)) {
      reasons[model.id] = 'Fixed assignment';
      continue;
    }
    const reservation = reserve(state, model.account, job.attempt, job.workPoints,
      job.reviewPoints, job.handoverPoints, now);
    if (!reservation) {
      reasons[model.id] = 'No verified room or duplicate attempt';
      continue;
    }
    choices.push({ id: model.id, reservation, price: model.price + job.review,
      remaining: room(reservation, model.account, now) });
  }
  if (policy === 'price') choices.sort((a, b) => a.price - b.price);
  if (policy === 'room') choices.sort((a, b) => b.remaining - a.remaining);
  return { selected: choices[0] ?? null, reasons };
}

module.exports = { route };
