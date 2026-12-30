'use strict';

/** Minutes after midnight, from a time such as 06:45. */
function toMinutes(text) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text);
  if (!match) throw new Error(`"${text}" is not a time of day`);
  return Number(match[1]) * 60 + Number(match[2]);
}

function toTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

module.exports = { toMinutes, toTime };
