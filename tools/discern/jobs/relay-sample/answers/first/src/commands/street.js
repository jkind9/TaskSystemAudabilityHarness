'use strict';
const { byName, read } = require('../read.js');

module.exports = street => read('customers').filter(c => !c.left && c.street === street).sort(byName).map(c => c.name);
