"""Trains the nearest-centroid model: even rows train, odd rows test. Writes model.json and metrics.json."""
import csv
import json
from pathlib import Path

from predict import nearest

HERE = Path(__file__).parent


def main():
    rows = list(csv.DictReader((HERE / "data.csv").open()))
    features = lambda r: [float(r["petal_length"]), float(r["petal_width"])]
    train, test = rows[0::2], rows[1::2]
    centroids = {}
    for label in sorted({r["species"] for r in train}):
        points = [features(r) for r in train if r["species"] == label]
        centroids[label] = [round(sum(p[i] for p in points) / len(points), 3) for i in range(2)]
    predicted = [nearest(centroids, features(r))[0] for r in test]
    correct = sum(p == r["species"] for p, r in zip(predicted, test))
    confusion = {a: {b: sum(1 for p, r in zip(predicted, test) if r["species"] == a and p == b) for b in centroids} for a in centroids}
    metrics = {"accuracy": round(correct / len(test), 3), "n_train": len(train), "n_test": len(test), "confusion": confusion}
    (HERE / "model.json").write_text(json.dumps({"features": ["petal_length", "petal_width"], "centroids": centroids}, indent=2) + "\n")
    (HERE / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
    print("accuracy", metrics["accuracy"], "on", len(test), "test rows")


if __name__ == "__main__":
    main()
