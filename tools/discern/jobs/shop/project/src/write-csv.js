'use strict';

function field(value) {
  const text = String(value);
  return /[",]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function csv(rows) {
  return rows.map(row => row.map(field).join(',') + '\n').join('');
}

module.exports = { csv };
