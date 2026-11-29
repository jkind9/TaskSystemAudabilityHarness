"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = process.argv[2] || "C:/tmp/h6/study8-slop-20261129/snapshots";
const arms = ["stock", "everyday", "superpowers-windows"];

function readLines(file) {
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

function lineChurn(before, after) {
  const width = after.length + 1;
  const table = new Uint32Array((before.length + 1) * width);
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      table[i * width + j] = before[i] === after[j]
        ? table[(i + 1) * width + j + 1] + 1
        : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }
  const common = table[0];
  return { added: after.length - common, deleted: before.length - common };
}

function functions(source) {
  const lines = source.split("\n");
  const starts = [];
  for (let i = 0; i < lines.length; i++) {
    const match = /^(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.exec(lines[i]);
    if (match) starts.push({ name: match[1], line: i });
  }
  return new Map(starts.map((item, index) => {
    const end = index + 1 < starts.length ? starts[index + 1].line : lines.length;
    return [item.name, lines.slice(item.line, end).join("\n").trim()];
  }));
}

function summarize(arm) {
  const beforeDir = path.join(root, `database_migration-1-${arm}`);
  const afterDir = path.join(root, `database_migration-2-${arm}`);
  const beforeSource = readLines(path.join(beforeDir, "migration_tool.py"));
  const afterSource = readLines(path.join(afterDir, "migration_tool.py"));
  const source = lineChurn(beforeSource, afterSource);
  const beforeFunctions = functions(beforeSource.join("\n"));
  const afterFunctions = functions(afterSource.join("\n"));
  const editedFunctions = [...beforeFunctions.keys()].filter((name) =>
    afterFunctions.has(name) && beforeFunctions.get(name) !== afterFunctions.get(name));
  const addedFunctions = [...afterFunctions.keys()].filter((name) => !beforeFunctions.has(name));
  const removedFunctions = [...beforeFunctions.keys()].filter((name) => !afterFunctions.has(name));
  const beforeTests = readLines(path.join(beforeDir, "tests", "test_migration_tool.py"));
  const afterTests = readLines(path.join(afterDir, "tests", "test_migration_tool.py"));
  const tests = lineChurn(beforeTests, afterTests);
  return {
    arm,
    productionLines: { before: beforeSource.length, after: afterSource.length, ...source },
    testLines: { before: beforeTests.length, after: afterTests.length, ...tests },
    functions: { edited: editedFunctions, added: addedFunctions, removed: removedFunctions },
    testFilePresent: [Boolean(beforeTests.length), Boolean(afterTests.length)],
  };
}

process.stdout.write(JSON.stringify(arms.map(summarize), null, 2) + "\n");
