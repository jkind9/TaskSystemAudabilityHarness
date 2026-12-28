# Model results

A nearest-centroid classifier on petal length and width (cm), trained by `python ml/train.py` on a synthetic sample of 24 flowers. Even rows train (12) and odd rows test (12).

Test accuracy: 0.917 (11 of 12).

| True \ predicted | versicolor | virginica |
|---|---|---|
| versicolor | 6 | 0 |
| virginica | 1 | 5 |

The one miss is a virginica flower at 4.9 x 1.6 cm. It is nearer the versicolor centre (4.75 x 1.5) than the virginica centre (5.467 x 2.017). The centres and these numbers are in `ml/model.json` and `ml/metrics.json`.
