# Order files

The till saves one file for each month. The first line names the fields. Each line after it is one order.

| Field | Meaning |
|---|---|
| `order` | the order number, such as `SH-4012` |
| `date` | the day it was placed, such as `2026-04-09` |
| `customer` | the name on the order |
| `type` | `retail` or `trade` |
| `region` | `mainland`, `islands` or `collect` |
| `weight_kg` | what the parcel weighs |
| `goods` | the price of the goods in pounds, before any discount |
| `status` | `sent`, `returned` or `cancelled` |

The till puts a name in double quotes when the name has a comma in it.
