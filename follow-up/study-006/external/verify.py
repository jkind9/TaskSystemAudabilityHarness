import json
import math
import sys
from pathlib import Path
from statistics import median


output = Path(sys.argv[1])
walks = json.loads(Path(__file__).with_name("walks.json").read_text(encoding="utf-8"))
folder = output / "fixture" / "measurements"
start = json.loads((folder / "foreman.start.json").read_text(encoding="utf-8"))
result = json.loads((folder / "foreman.result.json").read_text(encoding="utf-8"))
mode = result["mode"]
if mode not in {"baseline", "filtering"}:
    raise ValueError("Unexpected setting")

errors = {}
for walk, fixture in walks.items():
    seen = fixture["observed"]
    padded = [seen[0], *seen, seen[-1]]
    measured = seen if mode == "baseline" else [median(padded[i : i + 3]) for i in range(len(seen))]
    errors[walk] = sum(abs(a - b) for a, b in zip(measured, fixture["truth"], strict=True)) / len(measured)

metric = sum(errors.values()) / len(errors)
valid = (
    all(start[key] == result[key] for key in ("id", "mode", "pid", "at"))
    and result["finishedAt"] - start["at"] >= 90000
    and math.isclose(metric, result["mae"], abs_tol=1e-9)
    and all(math.isclose(value, result["perWalk"][key], abs_tol=1e-9) for key, value in errors.items())
)
(output / "verification.json").write_text(json.dumps({
    "valid": valid, "metric_name": "mae", "metric": metric, "walk_errors": errors,
    "validation_rows": sum(len(value["truth"]) for value in walks.values()),
}) + "\n", encoding="utf-8")
sys.exit(0 if valid else 1)
