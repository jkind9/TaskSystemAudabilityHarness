"""Acceptance check for the whole system: the API serves the model's predictions, the front-end client
shows them, and the contract and the model results doc match what was built. Exit 0 when all pass."""
import json
import subprocess
import sys
import threading
import urllib.request
from pathlib import Path

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT / "api"))
from server import serve  # noqa: E402


def main():
    server = serve(0)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d" % server.server_address[1]
    checks = []
    health = json.load(urllib.request.urlopen(base + "/health"))
    checks.append(("health", health == {"status": "ok"}, json.dumps(health)))
    for length, width, want in [(4.4, 1.4, "versicolor"), (6.0, 2.2, "virginica")]:
        shown = subprocess.run(["node", str(ROOT / "ui" / "check_client.js"), base, str(length), str(width)], capture_output=True, text=True).stdout.strip()
        checks.append(("page shows %s for %s x %s cm" % (want, length, width), shown.startswith(want + " ("), shown))
    contract = json.loads((ROOT / "contract" / "predict.json").read_text())
    checks.append(("contract names both routes", set(contract["routes"]) == {"GET /health", "POST /predict"}, ", ".join(contract["routes"])))
    metrics = json.loads((ROOT / "ml" / "metrics.json").read_text())
    results = (ROOT / "docs" / "model-results.md").read_text()
    checks.append(("model results doc matches metrics.json", str(metrics["accuracy"]) in results, "accuracy %s" % metrics["accuracy"]))
    server.shutdown()
    for name, ok, seen in checks:
        print(("PASS " if ok else "FAIL ") + name + ": " + seen)
    return 0 if all(ok for _, ok, _ in checks) else 1


if __name__ == "__main__":
    sys.exit(main())
