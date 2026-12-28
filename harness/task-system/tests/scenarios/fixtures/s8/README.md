# Flower classifier

Three parts, built in parallel by three sessions, meet at one contract:

- `ml/`: a nearest-centroid model trained on petal length and width.
- `api/`: a standard-library HTTP server that serves the model's predictions.
- `ui/`: a page, and its client, that asks the API and shows the answer.

`contract/predict.json` is the API contract both the server and the page follow. `python check_system.py` checks the whole system.
