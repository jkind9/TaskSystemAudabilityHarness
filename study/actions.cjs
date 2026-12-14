'use strict';
const { verify } = require('./review-packet.cjs');

function reconcile(packet, assignments, sealed, observations) {
  if (!verify(packet, assignments, sealed)) throw new Error('Incomplete review');
  const reports = sealed.map(entry => JSON.parse(entry.body));
  const groups = new Map();
  const unresolved = [];
  for (const observation of observations) {
    const { requirement, behavior, source, revision } = observation;
    if (revision !== packet.digest) throw new Error('Recheck changed delivery');
    groups.set(JSON.stringify([requirement, behavior]), { ...observation, source, reports: [] });
  }
  for (const { receipt, reply } of reports) {
    for (const finding of reply.findings) {
      const group = groups.get(JSON.stringify([finding.requirement, finding.behavior]));
      if (!group || group.source !== finding.source) {
        unresolved.push({ ...finding, status: 'unverified', reviewer: receipt.id,
          owner: 'reviewer', recheck: 'Supply a reproducible citation for this revision' });
      } else group.reports.push({ reviewer: receipt.id, decision: finding.decision });
    }
  }
  const actions = [], disproved = [];
  for (const group of groups.values()) {
    if (group.actual !== group.expected) actions.push(group);
    else if (group.status === 'optional') actions.push(group);
    else if (group.reports.some(r => r.decision === 'reject')) disproved.push(group);
  }
  const order = ['block', 'repair', 'unverified', 'optional'];
  actions.push(...unresolved);
  actions.sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
  return { actions, disproved, cost: reports.reduce((s, r) => s + r.reply.cost, 0) + 3 };
}
module.exports = { reconcile };
