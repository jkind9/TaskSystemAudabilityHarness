# Report format

## All reports

- Lists are printed as comma-separated lines. The first line names the columns.
- A name with a comma in it is printed in double quotes, as in the order files.
- Money is in pounds with two decimals and no pound sign. A discount is printed as a positive amount.

## Naming a period

| Period | Written as | Notes |
|---|---|---|
| day | `2026-04-09` | |
| week | `2026-W15` | weeks start on Monday; the number always has two digits |
| month | `2026-04` | |
| quarter | `2026-Q2` | |

Week 1 of a year is the week with that year's first Thursday in it. A week that spans two years belongs to the
year its Thursday is in, so Friday 1 January 2027 is in `2026-W53`.

## Orders: `node main.js report <order files>`

Columns: `order,date,customer,goods,delivery,total`. The total is goods plus delivery, before any discount.

## Month totals: `node main.js month <yyyy-mm> <order files>`

One figure on each line, for the orders placed in that month.

## Discounts: `node main.js discounts <order files>`

Columns: `order,goods,discount`.

## Customer summary: `node main.js summary <order files>`

Columns: `period,customer,orders,goods,discount,delivery,total`. There is one line for each customer in each period
they ordered in, sorted by period and then by customer, A to Z. `orders` is how many they placed. Cancelled and
returned orders count too. The total is goods, less discount, plus delivery. All the order files named are added up
together.
