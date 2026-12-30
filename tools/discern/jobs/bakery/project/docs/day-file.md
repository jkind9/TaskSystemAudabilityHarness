# The day's list

One file for each day, named after it, such as `deliveries/2026-05-14.csv`. The first line names the columns.

| Column | Meaning |
|---|---|
| `delivery` | the delivery number, such as `D-141` |
| `customer` | who it is for |
| `place` | one of the places in `data/drive-minutes.csv` |
| `trays` | how many trays, a whole number |
| `window` | when the customer can take it, such as `09:00-11:30`. Empty means any time |

Older lists have no `window` column. That means any time for every delivery.

A van keeps to a window if it arrives at the start, at the end or in between.

## Mistakes

A mistake in the list stops the program. It prints a message that names the delivery, ends with exit code 1 and
saves no plan. These are mistakes:

- a place we do not know
- trays that are not a whole number, or are less than 1
- a window that is not two times of day, or that ends before it starts
- a delivery no van could make in its window, even going there first
