"use strict";
// The current time. Scenario tests fix it with HARNESS_NOW (an ISO time), so journal lines, record
// dates and the hook log come out the same on every run.
const now = (env = process.env) => (env.HARNESS_NOW ? new Date(env.HARNESS_NOW) : new Date());
module.exports = { now };
