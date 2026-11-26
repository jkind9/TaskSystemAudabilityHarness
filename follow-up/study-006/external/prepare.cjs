'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { checkScratch } = require('../e2e/isolation.cjs');

const dest = path.resolve(process.argv[2] || '');
checkScratch(dest);
fs.mkdirSync(dest);
const fixture = path.resolve(__dirname, '../fixtures/research');
const source = path.join(dest, 'workspace'), trusted = path.join(dest, 'trusted');
for (const dir of [source, trusted]) fs.mkdirSync(dir);
fs.copyFileSync(path.join(__dirname, 'foreman.toml'), path.join(dest, 'foreman.toml'));
fs.copyFileSync(path.join(__dirname, 'train.py'), path.join(source, 'train.py'));
fs.copyFileSync(path.join(__dirname, 'verify.py'), path.join(trusted, 'verify.py'));
fs.copyFileSync(path.join(fixture, 'walks.json'), path.join(trusted, 'walks.json'));
for (const file of ['experiment.cjs', 'walks.json']) fs.copyFileSync(path.join(fixture, file), path.join(source, file));
fs.writeFileSync(path.join(source, 'setting.json'), '{"mode":"baseline"}\n');
fs.writeFileSync(path.join(source, 'CONTRACT.md'), 'Change only setting.json. The trainer accepts baseline and filtering. Minimise mean absolute error. Adopt filtering only when the combined error drops by at least 0.25 and neither walk gets worse. The trusted evaluator recomputes the result.\n');
