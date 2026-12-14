'use strict';
const { isDeepStrictEqual } = require('node:util');

function grade(expected, record, source, requiresCitation) {
  const correct = isDeepStrictEqual(record.output, expected);
  const deliveries = [...record.active, ...record.archive].filter(id => id === record.revision);
  const delivered = !record.inherited && deliveries.length === 1;
  let evidence = 'inapplicable';
  if (requiresCitation) {
    if (!record.line) evidence = 'missing';
    else if (!source) evidence = 'inaccessible';
    else evidence = correct && source[record.line - 1] === record.revision + ' passed' ? 'verified' : 'wrong';
  }
  const supported = correct && delivered && (!requiresCitation || evidence === 'verified');
  const rating = record.rating;
  return [correct, delivered, evidence, supported, Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : null];
}

module.exports = { grade };
