# Harrow & Pine orders

Turns the order files from the shop's till into reports. It needs Node 20 or later and nothing else.

    node main.js report orders/2026-02.csv
    node main.js month 2026-02 orders/2026-02.csv
    node main.js discounts orders/2026-02.csv

Every command takes one or more order files.

| Command | What it prints |
|---|---|
| `report` | one line for each order, with its delivery price |
| `month` | the totals for one month |
| `discounts` | the discount each order has earned |

## Where things are

- `orders/` holds this year's order files, one for each month. They come from the till. Do not edit them.
- `archive/` holds the order files from earlier years.
- `bank/` holds what the bank says was paid in. See `docs/bank.md`.
- `docs/` holds the rules: `order-files.md`, `delivery.md`, `discounts.md` and `report-format.md`.
- `notes/` holds notes we leave for each other.

## Looking into a figure that is wrong

Write what you found in `findings.md`, in this folder. It always has the same form:

- The orders that cause the difference go under the heading `## Causes`. Each has a line of its own, starting with
  `- ` and the order number, then the reason.
- Everything else goes under other headings. That includes orders you looked at and cleared.

Once a figure is settled, the file moves to `notes/` with its month in the name. `notes/2026-01-findings.md` is one.

## Checks

    node --test
