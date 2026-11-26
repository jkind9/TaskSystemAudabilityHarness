# LineKit

LineKit reads annotated CSV files with a name and a numeric value. A hash outside quotes starts a comment. Quotes follow CSV rules, including doubled quotation marks inside a field. Loaders skip blank lines and malformed rows.

`sample.csv` is an example input. Run `python -m unittest discover -s tests` from this directory.
