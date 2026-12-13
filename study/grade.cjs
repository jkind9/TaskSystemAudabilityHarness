'use strict';
function clarity(reply) {
  const value = reply.audit?.clarity ?? reply.clarity;
  return Number.isInteger(value) && value >= 1 && value <= 5 ? value : null;
}

// The fixture promises a new file and an exact statement at a named source line.
function grade(contract, {base, tree, current, archive, sources}) {
  const {job, path, expected, revision, fact} = contract;
  const artifact = tree[path] === expected;
  const records = contract.activeOnly ? current : current.concat(archive);
  const matching = records.filter(r => r.job === job && r.path === path && r.revision === revision);
  const delivered = artifact && !Object.hasOwn(base, path) && matching.length === 1;
  const record = matching[0];
  const evidence = delivered && sources[record.source]?.[record.line - 1] === fact;
  return {artifact:Number(artifact), delivered:Number(delivered), evidence:Number(evidence)};
}
module.exports = {grade, clarity};
