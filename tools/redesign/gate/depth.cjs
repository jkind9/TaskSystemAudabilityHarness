'use strict';
// Lists every function under a folder with its deepest nesting of decisions and loops. Needs node --expose-internals.
const fs = require('node:fs');
const path = require('node:path');
const { parse } = require('internal/deps/acorn/acorn/dist/acorn');

const CONTROL = new Set(['IfStatement', 'ForStatement', 'ForOfStatement', 'ForInStatement', 'WhileStatement', 'DoWhileStatement', 'SwitchStatement', 'TryStatement']);
const FUNCTION = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const children = node => Object.values(node).flat().filter(child => child && typeof child.type === 'string');

/** Functions inside a function are measured on their own. */
function depth(node) {
  const inner = children(node).filter(child => !FUNCTION.has(child.type)).map(child => {
    const elseIf = node.type === 'IfStatement' && child === node.alternate && child.type === 'IfStatement';
    return depth(child) - Number(elseIf);
  });
  return Number(CONTROL.has(node.type)) + Math.max(0, ...inner);
}

function functions(code) {
  const found = [];
  const visit = node => {
    if (FUNCTION.has(node.type)) found.push({ line: node.loc.start.line, depth: depth(node.body) });
    children(node).forEach(visit);
  };
  visit(parse(code, { ecmaVersion: 'latest', locations: true, allowHashBang: true, allowReturnOutsideFunction: true }));
  return found;
}

const root = process.argv[2];
const files = fs.readdirSync(root, { recursive: true }).filter(name => /\.c?js$/.test(name));
const rows = files.flatMap(name => functions(fs.readFileSync(path.join(root, name), 'utf8')).map(row => ({ file: name.replaceAll('\\', '/'), ...row })));
console.log(JSON.stringify(rows));
