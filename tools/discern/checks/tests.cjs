'use strict';
// The tests a task adds, as <file>::<name>, read from the lines it added, so the record names the
// regression test a reader can rerun at no model cost. In Study 6 one of four deployed records
// named a qualifying test, and three readers lost credit on a test reference that did not resolve.
const TEST_FILE = /(^|\/)(tests?|__tests__|spec)\/|(^|\/)test_[^/]*$|_test\.\w+$|\.(test|spec)\.\w+$/i;
const DEFINITIONS = [
  /^\s*(?:async\s+)?def\s+(?<name>test\w*)\s*\(/,
  /^\s*func\s+(?<name>Test\w+)\s*\(/,
  /^\s*(?:test|it)\s*\(\s*(['"`])(?<name>(?:(?!\1).)+)\1/,
];

/** [{ path, addedRuns }] -> ["tests/test_a.py::test_b", ...] in diff order. */
function addedTests(files) {
  return files.filter(f => TEST_FILE.test(f.path)).flatMap(f => f.addedRuns.flat()
    .map(line => DEFINITIONS.map(re => line.match(re)?.groups.name).find(Boolean))
    .filter(Boolean).map(name => f.path + '::' + name));
}

module.exports = { addedTests, TEST_FILE };
