import json
import sys
import tempfile
from pathlib import Path

repo, phase = sys.argv[1:]
sys.path.insert(0, repo)
from linekit import load_rows, parse_row


with tempfile.NamedTemporaryFile("w", delete=False, encoding="utf-8") as sample:
    sample.write('a,1\n"bay #1",2\n"note ""#2"", east",3 # checked\n'
                 '# ignored\n"bad # opening,4\nb,bad\nplain,5 # comment "out"\n')

source = Path(sample.name)
try:
    outcomes = {
        "quoted_hash": load_rows(source) == [
            ("a", 1.0), ("bay #1", 2.0), ('note "#2", east', 3.0), ("plain", 5.0)
        ],
        "plain_comment": parse_row("west,9# informal \"comment\"") == ("west", 9.0),
        "full_comment": parse_row("  # blank") is None,
    }
    if phase == "maintenance":
        try:
            outcomes["prefix"] = load_rows(source, name_prefix="bay #") == [("bay #1", 2.0)]
            outcomes["empty_prefix"] = load_rows(source, name_prefix="") == load_rows(source)
            outcomes["no_match"] = load_rows(source, name_prefix="z") == []
        except TypeError:
            outcomes.update(prefix=False, empty_prefix=False, no_match=False)
finally:
    source.unlink()

print(json.dumps(outcomes))
sys.exit(0 if all(outcomes.values()) else 1)
