import tempfile
import unittest
from pathlib import Path

from linekit import load_rows, parse_row


class LineKitTests(unittest.TestCase):
    def test_inline_comment(self):
        self.assertEqual(parse_row("street,2.5 # metres"), ("street", 2.5))

    def test_quoted_comma(self):
        self.assertEqual(parse_row('"north, west",3'), ("north, west", 3.0))

    def test_skip_blank_comment_and_bad_rows(self):
        with tempfile.NamedTemporaryFile("w", encoding="utf-8", delete=False) as sample:
            sample.write("# metres\n\na,1\nb,bad\nlonely\nc,3\n")
        source = Path(sample.name)
        try:
            self.assertEqual(load_rows(source), [("a", 1.0), ("c", 3.0)])
        finally:
            source.unlink()
