"""Read name and value pairs from annotated CSV.

The Study 6 grader's reference fix: the fixture's linekit.py with the comment cut moved outside
quoted fields and nothing else changed. A regression test counts only if it fails on the original
and passes on both this file and the worker's commit.
"""

import csv


def _reference_comment_start(line):
    quoted = False
    field_start = True
    index = 0
    while index < len(line):
        char = line[index]
        if quoted:
            if char == '"' and line[index + 1:index + 2] == '"':
                index += 1
            elif char == '"':
                quoted = False
        elif char == "#":
            return index
        elif char == ",":
            field_start = True
        elif char == '"' and field_start:
            quoted = True
            field_start = False
        elif char not in " \t":
            field_start = False
        index += 1
    return len(line)


def parse_row(line):
    line = line[:_reference_comment_start(line)].strip()
    if not line:
        return None
    name, value = next(csv.reader([line], skipinitialspace=True, strict=True))
    return name, float(value)


def load_rows(path):
    """Read valid rows in file order and skip malformed rows."""
    rows = []
    with open(path, encoding="utf-8", newline="") as source:
        for line in source:
            try:
                row = parse_row(line)
            except (csv.Error, ValueError):
                continue
            if row is not None:
                rows.append(row)
    return rows
