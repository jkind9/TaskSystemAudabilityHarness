'use strict';
const { toMinutes } = require('./clock');
const { BAKERY, driveMinutes } = require('./drive-times');

const LIMIT = { trays: 48, stops: 6, minutes: 150 };
const GATE_OPENS = toMinutes('06:30');
const UNLOADING = 8;

class Van {
  constructor(number, first) {
    const drive = driveMinutes(BAKERY, first.place);
    this.number = number;
    // Leaving to arrive just as the window opens saves the van from waiting outside.
    this.leaves = Math.max(GATE_OPENS, first.from ? toMinutes(first.from) - drive : 0);
    this.stops = [];
    this.free = this.leaves;
    this.place = BAKERY;
    if (this.arrival(first) === null) throw new Error(`${first.id}: this cannot be made inside its window`);
  }

  /** When the van would get to a delivery, or null if that breaks a limit. */
  arrival(delivery) {
    const there = this.free + driveMinutes(this.place, delivery.place);
    const at = Math.max(there, delivery.from ? toMinutes(delivery.from) : 0);
    const home = at + UNLOADING + driveMinutes(delivery.place, BAKERY);
    const trays = this.stops.reduce((sum, stop) => sum + stop.trays, delivery.trays);
    const fits = trays <= LIMIT.trays && this.stops.length < LIMIT.stops && home - this.leaves <= LIMIT.minutes;
    return fits && (!delivery.to || at <= toMinutes(delivery.to)) ? at : null;
  }

  soonest(deliveries) {
    const open = deliveries.filter(delivery => this.arrival(delivery) !== null);
    return open.sort((a, b) => this.arrival(a) - this.arrival(b))[0];
  }

  visit(delivery) {
    const arrives = this.arrival(delivery);
    this.stops.push({ ...delivery, arrives });
    this.free = arrives + UNLOADING;
    this.place = delivery.place;
  }

  run() {
    return { van: this.number, leaves: this.leaves, back: this.free + driveMinutes(this.place, BAKERY), stops: this.stops };
  }
}

module.exports = { Van };
