'use strict';
const { byName, read } = require('../read.js');
const { pounds } = require('../money.js');
const { paysMoney } = require('../paying.js');

module.exports = () => {
  const visits = read('visits'), payments = read('payments');
  return read('customers').filter(paysMoney).sort(byName).flatMap(({ name, price }) => {
    const cost = visits.filter(v => v.name === name).length * Number(price);
    const paid = payments.filter(p => p.name === name).reduce((sum, p) => sum + Number(p.amount), 0);
    return cost > paid ? [`${name} ${pounds(cost - paid)}`] : [];
  });
};
