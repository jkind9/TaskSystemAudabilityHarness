'use strict';
const { Book } = require('./src/book.js');

const [command, argument] = process.argv.slice(2), book = new Book();
if (!Object.hasOwn(Book.prototype, command || '') || command === 'constructor') {
  console.error(`There is no command "${command || ''}". See docs/commands.md.`);
  process.exitCode = 1;
} else process.stdout.write(book[command](argument).map(line => line + '\n').join(''));
