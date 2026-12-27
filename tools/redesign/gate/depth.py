"""Lists every Python function under a folder with its deepest nesting of decisions and loops."""
import ast
import json
import sys
from pathlib import Path

FUNCTION = (ast.FunctionDef, ast.AsyncFunctionDef)
SEPARATE = FUNCTION + (ast.ClassDef, ast.Lambda)
CONTROL = (ast.If, ast.For, ast.AsyncFor, ast.While, ast.Try, ast.TryStar, ast.With, ast.AsyncWith, ast.Match)


def is_elif(node, child):
    return isinstance(node, ast.If) and node.orelse == [child] and isinstance(child, ast.If) and child.col_offset == node.col_offset


def depth(node):
    inner = [depth(child) - is_elif(node, child) for child in ast.iter_child_nodes(node) if not isinstance(child, SEPARATE)]
    return isinstance(node, CONTROL) + max(inner, default=0)


root = Path(sys.argv[1])
rows = []
for file in sorted(root.rglob("*.py")):
    tree = ast.parse(file.read_text(encoding="utf-8"))
    rows += [{"file": file.relative_to(root).as_posix(), "line": node.lineno, "depth": depth(node)}
             for node in ast.walk(tree) if isinstance(node, FUNCTION)]
print(json.dumps(rows))
