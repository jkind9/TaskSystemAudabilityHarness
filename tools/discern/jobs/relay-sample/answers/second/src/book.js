'use strict';
const { read } = require('./read.js');

const HOW_OFTEN = { weeks: 5, word: 'five' }, SIGNED = 'Nora and Pip', IN_EGGS = 'The Hall';
const money = pence => `${Math.floor(pence / 100)}.${String(pence % 100).padStart(2, '0')}`;

/** One pass over the lists gives each customer's cleans and what they paid. Each command only chooses from that. */
class Book {
  #people = new Map();

  constructor() {
    for (const c of read('customers')) this.#people.set(c.name, { ...c, price: +c.price, cleans: [], paid: 0 });
    for (const v of read('visits')) this.#people.get(v.name).cleans.push(v.date);
    for (const p of read('payments')) this.#people.get(p.name).paid += +p.amount;
  }

  #sorted(keep) { return [...this.#people.keys()].sort().map(name => this.#people.get(name)).filter(keep); }

  customers() { return this.#sorted(p => !p.left).map(p => `${p.name}, ${p.street}`); }

  owed() { return this.#sorted(p => p.name !== IN_EGGS && p.price * p.cleans.length > p.paid).map(p => `${p.name} ${money(p.price * p.cleans.length - p.paid)}`); }

  due(day) {
    const before = new Date(day);
    before.setUTCDate(before.getUTCDate() - 7 * HOW_OFTEN.weeks);
    const limit = before.toISOString().slice(0, 10), lines = this.#sorted(p => !p.left && p.cleans.length).map(p => [p.cleans.sort().at(-1), p.name]);
    return lines.filter(([last]) => last <= limit).sort().map(([last, name]) => `${name}, ${last}`);
  }

  street(name) { return this.#sorted(p => !p.left && p.street === name).map(p => p.name); }

  slip(name) { return [`Dear ${name},`, `Your windows were cleaned on ${this.#people.get(name).cleans.sort().at(-1)}.`, `We come every ${HOW_OFTEN.word} weeks.`, SIGNED]; }

  takings(month) {
    const streets = new Map();
    let total = 0;
    for (const p of this.#sorted(p => p.name !== IN_EGGS)) {
      const earned = p.price * p.cleans.filter(date => date.slice(0, 7) === month).length;
      if (earned) streets.set(p.street, (streets.get(p.street) || 0) + earned);
      total += earned;
    }
    return [...[...streets].sort().map(([street, pence]) => `${street} ${money(pence)}`), `Total ${money(total)}`];
  }

  find(text) { return this.#sorted(p => p.name.toUpperCase().includes(text.toUpperCase())).map(p => `${p.name}, ${p.street}`); }
}

module.exports = { Book };
