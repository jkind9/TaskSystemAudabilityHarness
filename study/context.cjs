'use strict';
const hash = text => require('node:crypto').createHash('sha256').update(text).digest('hex');
function observe(log) {
  const rows = log.split('\n'), failed = rows.filter(line => line.startsWith('FAIL ')).length;
  const first = rows.findIndex(line => line.startsWith('FAIL '));
  const digest = hash(log);
  const text = [rows[0], rows.length + ' checks, ' + failed + ' failed, ' + (rows.length-1) +
    ' omitted. First failure line ' + (first < 0 ? 'none' : first+1) + '. Log ' + digest].join('\n');
  return {text, failed, first, digest};
}
function lookup(note, log) {
  if (hash(log) !== note.digest) throw new Error('Log changed');
  return log.split('\n')[note.first];
}
function section(manual, id) {
  const parts = manual.split(/^## /m).filter(s => s.split('\n')[0].endsWith('{#' + id + '}'));
  if (parts.length !== 1) throw new Error('Check the full reference');
  return {id, revision:hash(manual), text:parts[0].split('\n').slice(1).join('\n').trim()};
}
module.exports = {observe, lookup, section, hash};
