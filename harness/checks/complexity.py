"""Measure control flow inside each function without charging it for inner scopes."""
import ast
import json
import sys

CONTROL = (ast.If, ast.For, ast.AsyncFor, ast.While, ast.Try, ast.TryStar, ast.With, ast.AsyncWith, ast.Match)
FUNCTIONS = (ast.FunctionDef, ast.AsyncFunctionDef)
SCOPES = FUNCTIONS + (ast.ClassDef, ast.Lambda)


def depth(node):
    level = 0
    for child in ast.iter_child_nodes(node):
        if isinstance(child, SCOPES):
            continue
        # Python represents elif as an if in the else branch at the same indentation.
        same_level = isinstance(node, ast.If) and isinstance(child, ast.If) and node.col_offset == child.col_offset
        level = max(level, depth(child) - same_level)
    return level + isinstance(node, CONTROL)


def functions(source):
    # Windows PowerShell saves a byte-order mark. Python skips it when it runs a file, but ast.parse does not.
    tree = ast.parse(source.removeprefix("\ufeff"))
    return [
        {"name": node.name, "line": node.lineno, "depth": depth(node)}
        for node in ast.walk(tree)
        if isinstance(node, FUNCTIONS)
    ]


def main():
    # Read bytes as UTF-8: on Windows sys.stdin uses the local code page, which garbles non-ASCII source.
    files = json.loads(sys.stdin.buffer.read().decode("utf-8"))["files"]
    out = {}
    for name, source in files.items():
        try:
            out[name] = functions(source)
        except SyntaxError:
            out[name] = None
    json.dump(out, sys.stdout)


if __name__ == "__main__":
    main()
