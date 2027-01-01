'use strict';
const { read } = require('../read.js');

module.exports = name => {
  const last = read('visits').filter(v => v.name === name).map(v => v.date).sort().at(-1);
  return [`Dear ${name},`, `Your windows were cleaned on ${last}.`, 'We come every five weeks.', 'Nora and Pip'];
};
