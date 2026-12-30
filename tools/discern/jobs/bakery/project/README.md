# Field Lane Bakery deliveries

Plans the morning's deliveries from the day's list. It needs Node 20 or later and nothing else.

    node main.js check deliveries/2026-05-14.csv
    node main.js plan deliveries/2026-05-14.csv

| Command | What it does |
|---|---|
| `check <day file>` | reads the day's list and says how many deliveries and trays it holds |
| `plan <day file>` | plans the day, prints the plan and saves it in `plans/` |

`plan` takes two options. `--out <folder>` saves the plan in another folder. `--replace` writes over a plan that is
already saved. Without it, a saved plan is never written over.

## Where things are

- `deliveries/` holds one list for each day. See `docs/day-file.md`.
- `plans/` holds the saved plans. The drivers work from these, so past ones are kept as they are.
- `data/drive-minutes.csv` holds the minutes between places, the same in both directions.
- `data/drivers.csv` says who drives each van.
- `docs/` holds the rules: `day-file.md`, `timing.md`, `vans.md`, `run-sheet.md` and `plan-format.md`.

Everything has gone out on one van so far, in the order of the list.

## Checks

    node --test
