'use strict';
const { createHash } = require('node:crypto');

// The caller pins the contents of the approved section, so moving it needs no edit.
function lookup(manual, heading, digest) {
  const sections = manual.split(/^## /m).slice(1)
    .map(s => s.trimEnd()).filter(s => s.startsWith(heading + '\n'));
  if (sections.length !== 1) throw new Error('Missing or ambiguous procedure. Recheck the complete guide.');
  const text = '## ' + sections[0];
  if (createHash('sha256').update(text).digest('hex') !== digest) {
    throw new Error('Procedure changed. Recheck the complete guide.');
  }
  return text;
}
module.exports = { lookup };
