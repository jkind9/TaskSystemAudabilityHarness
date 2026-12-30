# Saved plans, second format

The depot's screen will read our saved plans. It needs them in this shape:

```json
{
  "format": 2,
  "date": "2026-05-14",
  "vans": {
    "2": {
      "out": "07:10",
      "in": "09:02",
      "drops": [
        { "id": "D-141", "customer": "Copper Kettle", "place": "Harbour", "trays": 6, "at": "07:25" }
      ]
    }
  }
}
```

- `vans` has one entry for each van that goes out, under its number.
- `drops` are in the order the van drives them.
- The file keeps its name, such as `plans/2026-05-14.json`.
- Plans that are already saved are written again in the new shape.

The first format is the one `src/plan-file.js` writes today.
