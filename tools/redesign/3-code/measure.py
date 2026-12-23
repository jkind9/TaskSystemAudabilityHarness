"""Run with Python 3.12 from the review checkout."""
import ast
import json
import re
from pathlib import Path

RUNS = Path("private/discern/coding/campaigns/next-final-coding")
FUNCTION = (ast.FunctionDef, ast.AsyncFunctionDef)
CONTROL = (ast.If, ast.For, ast.AsyncFor, ast.While, ast.Try, ast.TryStar,
           ast.With, ast.AsyncWith, ast.Match)


def depth(node):
    children = (depth(child) for child in ast.iter_child_nodes(node)
                if not isinstance(child, FUNCTION + (ast.ClassDef, ast.Lambda)))
    return int(isinstance(node, CONTROL)) + max(children, default=0)


def measure(code):
    return [(f.lineno, f.end_lineno - f.lineno + 1, depth(f))
            for f in ast.walk(ast.parse(code)) if isinstance(f, FUNCTION)]


def examples():
    code = "def check(x):\n"
    rows = []
    for level in range(1, 5):
        code += "    " * level + "if x:\n"
        rows += measure(code + "    " * (level + 1) + "return True\n")
    rows += measure("def check(x):\n" + "    if not x: return False\n" * 4 + "    return True")
    rows += measure("def flat():\n" + "    pass\n" * 50)
    assert [row[2] for row in rows] == [1, 2, 3, 4, 1, 0]
    assert rows[-1][1] == 51
    assert measure("def a():\n    if x:\n        def b():\n            while x: pass") == [(1, 4, 1), (3, 2, 1)]
    return rows


results = {"examples": examples()}
for build in ("stock", "fa2be3b"):
    folder = RUNS / (build + ".sith.1") / "source"
    assert (folder / "sith.py").exists()
    results[build] = {p.name: measure(p.read_text(encoding="utf-8"))
                      for p in sorted(folder.glob("*.py")) if not p.name.startswith("test_")}
print(re.sub(r"\[\s+(\d+),\s+(\d+),\s+(\d+)\s+\]", r"[\1, \2, \3]",
             json.dumps(results, indent=1)))
