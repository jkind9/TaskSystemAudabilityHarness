# Quayside Ices

Counts the scoops sold at the kiosk. It needs Node 20 or later and nothing else.

    node main.js report may
    node main.js best may
    node main.js flavours may

- `report` prints each day of the month with the scoops sold, then the total.
- `best` prints the day that sold the most.
- `flavours` prints how many scoops of each flavour were sold.

The till writes `data/<month>.json` for 2026. It has one entry for each day, and each entry is the day's orders. The
opening hours are in `docs/opening-hours.md`.

Run the checks with `node --test`.
