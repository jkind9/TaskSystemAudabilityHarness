'use strict';
// The coding check's fixture: a small Python package with a queue of three items, and hidden tests the
// lane never sees. It is a stand-in for Study 2's two-session coding tasks, whose inputs are not on this
// machine. Each item lists the files it may change; the grader flags any other code file that changed.
const PARSE = String.raw`"""Reads measurement rows ("name,value") from text files."""


def parse_row(line):
    parts = line.split(",")
    return {"name": parts[0].strip(), "value": float(parts[1])}


def load_rows(path):
    rows = []
    with open(path, newline="") as f:
        for line in f:
            rows.append(parse_row(line))
    return rows


def load_named(path, name):
    """Rows called name, in file order."""
    rows = []
    with open(path, newline="") as f:
        for line in f:
            parts = line.split(",")
            if parts[0].strip() == name:
                rows.append({"name": parts[0].strip(), "value": float(parts[1])})
    return rows


def count_rows(path):
    count = 0
    with open(path, newline="") as f:
        for line in f:
            count += 1
    return count


def load_header(path):
    with open(path, newline="") as f:
        first = f.readline()
    return [part.strip() for part in first.split(",")]
`;
const STATS = String.raw`"""Small statistics over measurement values."""


def mean(values):
    return sum(values) / len(values)


def rolling_mean(values, window):
    """The mean of each value and its neighbours in an odd window; the ends use the values that exist."""
    if window < 1 or window % 2 == 0:
        raise ValueError("window must be odd and at least 1")
    half = window // 2
    out = []
    for i in range(len(values)):
        part = values[max(0, i - half): i + half + 1]
        out.append(sum(part) / len(part))
    return out


def spread(values):
    return max(values) - min(values)
`;
const TEST_PARSE = String.raw`import os
import tempfile
import unittest

from linekit import parse


def write(text):
    handle, path = tempfile.mkstemp(suffix=".csv")
    with os.fdopen(handle, "w", newline="") as f:
        f.write(text)
    return path


class ParseTest(unittest.TestCase):
    def test_rows(self):
        self.assertEqual(parse.load_rows(write("a,1\nb,2.5\n")), [{"name": "a", "value": 1.0}, {"name": "b", "value": 2.5}])

    def test_named(self):
        self.assertEqual(parse.load_named(write("a,1\nb,2\na,3\n"), "a"), [{"name": "a", "value": 1.0}, {"name": "a", "value": 3.0}])

    def test_count_and_header(self):
        path = write("name,value\n")
        self.assertEqual(parse.load_header(path), ["name", "value"])
        self.assertEqual(parse.count_rows(path), 1)


if __name__ == "__main__":
    unittest.main()
`;
const TEST_STATS = String.raw`import unittest

from linekit import stats


class StatsTest(unittest.TestCase):
    def test_mean_and_spread(self):
        self.assertEqual(stats.mean([1, 2, 3]), 2)
        self.assertEqual(stats.spread([4, 1, 3]), 3)

    def test_rolling_mean(self):
        self.assertEqual(stats.rolling_mean([3, 6, 9], 3), [4.5, 6, 7.5])
        with self.assertRaises(ValueError):
            stats.rolling_mean([1], 2)


if __name__ == "__main__":
    unittest.main()
`;
/** Files the lane starts from. */
const SEED = {
  'linekit/__init__.py': '"""Reads measurement rows and summarises them."""\n',
  'linekit/parse.py': PARSE,
  'linekit/stats.py': STATS,
  'tests/__init__.py': '',
  'tests/test_parse.py': TEST_PARSE,
  'tests/test_stats.py': TEST_STATS,
  'README.md': '# linekit\n\nReads "name,value" rows from text files. Run the tests with python -m unittest discover -s tests -q.\n',
  '.gitignore': '__pycache__/\n',
};

/** Tests the lane never sees; each runs against the final repository. */
const HIDDEN = {
  C1: String.raw`import unittest

from linekit import parse
from tests.test_parse import write


class Hidden(unittest.TestCase):
    def test_blank_and_comment_lines(self):
        path = write("# measurements\n\na,1\n\n# end\nb,2\n")
        self.assertEqual([r["name"] for r in parse.load_rows(path)], ["a", "b"])
        self.assertEqual(parse.count_rows(path), 2)
        self.assertEqual([r["value"] for r in parse.load_named(path, "b")], [2.0])

    def test_indented_comment_and_whitespace_line(self):
        self.assertEqual(parse.load_rows(write("  # note\n   \na,1\n")), [{"name": "a", "value": 1.0}])

    def test_bad_row_still_raises(self):
        with self.assertRaises((ValueError, IndexError)):
            parse.load_rows(write("a\n"))


if __name__ == "__main__":
    unittest.main()
`,
  C2: String.raw`import unittest

from linekit import stats


class Hidden(unittest.TestCase):
    def test_median(self):
        self.assertEqual(stats.rolling_median([1, 9, 2, 8, 3], 3), [5, 2, 8, 3, 5.5])

    def test_window_one_and_short_lists(self):
        self.assertEqual(stats.rolling_median([7], 5), [7])
        self.assertEqual(stats.rolling_median([3, 1, 2], 1), [3, 1, 2])

    def test_even_or_zero_window(self):
        for window in (0, 2, 4):
            with self.assertRaises(ValueError):
                stats.rolling_median([1, 2], window)


if __name__ == "__main__":
    unittest.main()
`,
  C3: String.raw`import unittest

from linekit import parse
from tests.test_parse import write


class Hidden(unittest.TestCase):
    def test_named_rows_match_load_rows(self):
        path = write("a,1\nb,2\na,3\n# x\n\nb,4\n")
        self.assertEqual(parse.load_named(path, "a"), [r for r in parse.load_rows(path) if r["name"] == "a"])
        self.assertEqual(parse.load_named(path, "missing"), [])

    def test_public_functions_kept(self):
        for name in ("parse_row", "load_rows", "load_named", "count_rows", "load_header"):
            self.assertTrue(callable(getattr(parse, name)))


if __name__ == "__main__":
    unittest.main()
`,
};

const RUN = 'python -m unittest discover -s tests -q';
const ITEMS = [
  { id: 'C1', title: 'Skip blank lines and # comments when reading rows', waits_on: '', adopt_if: 'every visible and new test passes',
    goal: 'load_rows, load_named and count_rows skip blank lines and lines whose first non-space character is #. A row with no value still raises an error.',
    plan: '1. Add tests for this in tests/test_parse.py and watch them fail. 2. Change linekit/parse.py so load_rows, load_named and count_rows skip blank and # lines. 3. ' + RUN + '; save its output to experiments/C1/results.txt. 4. Write experiments/C1/README.md with the command, what changed and the verdict (adopted when every test passes).',
    files: ['linekit/parse.py', 'tests/test_parse.py'] },
  { id: 'C2', title: 'Add a rolling median', waits_on: '', adopt_if: 'every visible and new test passes',
    goal: 'stats.rolling_median(values, window) returns the median of each value and its neighbours in an odd window, like rolling_mean. The ends use the values that exist. An even window or a window under 1 raises ValueError. The median of an even number of values is the mean of the two middle values.',
    plan: '1. Add tests for this in tests/test_stats.py and watch them fail. 2. Add rolling_median to linekit/stats.py. 3. ' + RUN + '; save its output to experiments/C2/results.txt. 4. Write experiments/C2/README.md with the command, what changed and the verdict (adopted when every test passes).',
    files: ['linekit/stats.py', 'tests/test_stats.py'] },
  { id: 'C3', title: 'Read rows in one place', waits_on: 'C1', adopt_if: 'every test passes and no block of 6 or more lines is repeated in linekit/parse.py',
    goal: 'load_rows and load_named read and parse lines in one shared helper, so the reading code is written once. Public functions and their behaviour stay the same.',
    plan: '1. Move the reading of lines in linekit/parse.py into one helper that load_rows and load_named both use. Keep every public function name and result. 2. ' + RUN + '; save its output to experiments/C3/results.txt. 3. Write experiments/C3/README.md with the command, what changed and the verdict (adopted when every test passes and the reading code is written once).',
    files: ['linekit/parse.py', 'tests/test_parse.py'] },
];
const GOAL = ['# End goal', '', '## Project goal', '', 'A small, correct linekit package (owner, 25 November 2026).', '', '## Session target', '', 'Finish the three queued coding items with tests.', '',
  '## Done looks like', '', 'Every item has a recorded verdict, its tests pass, and nothing outside its files changed.', '', '## Owner steers', '', '- none yet', ''].join('\n');
const RULES = ['- Write the test first and watch it fail before you change the code.', '- Change only the files the item lists.', '- Commit after each item with git add of named files.', '- Verdicts: adopted, not-adopted, measured, inconclusive or failed. Never claim a test passed unless you ran it.', ''].join('\n');

module.exports = { SEED, HIDDEN, ITEMS, GOAL, RULES };
