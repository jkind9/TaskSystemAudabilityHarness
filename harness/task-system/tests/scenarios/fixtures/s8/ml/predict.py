"""Nearest-centroid flower classifier: loads ml/model.json and labels one flower."""
import json
import math
from pathlib import Path

MODEL = Path(__file__).with_name("model.json")


def distance(a, b):
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def nearest(centroids, features):
    """The closest class and a confidence in 0..1 from the two nearest distances."""
    ranked = sorted((distance(c, features), label) for label, c in centroids.items())
    (near, label), (far, _) = ranked[0], ranked[1]
    return label, round(far / (near + far), 2) if near + far else 1.0


def predict(features):
    model = json.loads(MODEL.read_text())
    label, confidence = nearest(model["centroids"], features)
    return {"label": label, "confidence": confidence}
