'use strict';
const fs = require('node:fs');
const path = require('node:path');

const [name, ...rest] = process.argv.slice(2);
const file = path.join(__dirname, 'src/commands', `${name}.js`);
if (!/^[a-z]+$/.test(name || '') || !fs.existsSync(file)) {
  console.error(`There is no command "${name || ''}". See docs/commands.md.`);
  process.exitCode = 1;
} else {
  for (const line of require(file)(...rest)) console.log(line);
}
