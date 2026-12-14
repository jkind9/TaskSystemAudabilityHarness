'use strict';

// The receiver returns true only after retaining the update for this reader.
function deliver(last, current, receive, full = false) {
  const changes = Object.entries(current).filter(([key, value]) => full || last[key] !== value);
  if (!changes.length) return 0;
  const text = JSON.stringify(Object.fromEntries(changes));
  if (receive(text)) Object.assign(last, current);
  return Buffer.byteLength(text);
}
module.exports = { deliver };
