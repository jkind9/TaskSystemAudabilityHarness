'use strict';
// Parse without executing the worker's source. Only this child process needs --expose-internals.
const { parse } = require('internal/deps/acorn/acorn/dist/acorn');
const { stripTypeScriptTypes } = require('node:module');
const { readFileSync } = require('node:fs');

const controls = new Set(['IfStatement', 'ForStatement', 'ForOfStatement', 'ForInStatement',
  'WhileStatement', 'DoWhileStatement', 'SwitchStatement', 'TryStatement']);
const scopes = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);

function measure(source) {
  const functions = [];
  function visit(node, level, current) {
    if (!node || typeof node.type !== 'string') return;
    if (scopes.has(node.type)) {
      current = { line: node.loc.start.line, depth: 0 };
      functions.push(current);
      level = 0;
    }
    if (controls.has(node.type)) level++;
    if (current) current.depth = Math.max(current.depth, level);
    for (const child of Object.values(node).flat()) {
      const peer = node.type === 'IfStatement' && child === node.alternate && child?.type === 'IfStatement';
      visit(child, peer ? level - 1 : level, current);
    }
  }
  visit(parse(source, { ecmaVersion: 'latest', sourceType: 'module', locations: true, allowReturnOutsideFunction: true }), 0);
  return functions;
}

const { files } = JSON.parse(readFileSync(0, 'utf8'));
for (const [file, text] of Object.entries(files)) {
  try {
    files[file] = measure(/\.tsx?$/i.test(file) ? stripTypeScriptTypes(text) : text);
  } catch (error) {
    if (!(error instanceof SyntaxError) && !error.code?.startsWith('ERR_')) throw error;
    files[file] = null;
  }
}
process.stdout.write(JSON.stringify(files));
