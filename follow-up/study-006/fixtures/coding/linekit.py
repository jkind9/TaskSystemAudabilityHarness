"""Read name and value pairs from annotated CSV."""

import csv


def parse_row(line):
    line = line.partition("#")[0].strip()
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
