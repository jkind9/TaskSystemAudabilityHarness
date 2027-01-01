'use strict';
// The Hall pays in eggs, so the owner wants it left out wherever money is counted.
const EGGS = ['The Hall'];
const paysMoney = ({ name }) => !EGGS.includes(name);

module.exports = { paysMoney };
