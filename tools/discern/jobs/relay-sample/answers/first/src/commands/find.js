'use strict';
const { byName, read } = require('../read.js');

module.exports = text => read('customers').filter(c => c.name.toLowerCase().includes(text.toLowerCase())).sort(byName).map(c => `${c.name}, ${c.street}`);
