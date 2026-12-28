import json
import sys


def interval_score(lower, upper, truth, alpha):
    width = upper - lower
    below = max(lower - truth, 0.0)
    above = max(truth - upper, 0.0)
    penalty = (2.0 / alpha) * (below + above)
    return width + penalty


def main(path):
    rows = json.load(open(path))
    scores = [interval_score(r["lower"], r["upper"], r["truth"], 0.1) for r in rows]
    print(sum(scores) / len(scores))


if __name__ == "__main__":
    main(sys.argv[1])
