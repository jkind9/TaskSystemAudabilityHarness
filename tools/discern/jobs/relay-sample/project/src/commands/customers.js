'use strict';
const { byName, read } = require('../read.js');

module.exports = () => read('customers').filter(c => !c.left).sort(byName).map(c => `${c.name}, ${c.street}`);
