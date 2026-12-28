# Prediction API

Start it with `python api/server.py`; it listens on `http://127.0.0.1:8000`. The machine-readable contract is `contract/predict.json`.

| Route | Request | Response |
|---|---|---|
| `GET /health` | none | `200 {"status": "ok"}` |
| `POST /predict` | `{"features": [petal_length, petal_width]}`, both in cm | `200 {"label": "versicolor" or "virginica", "confidence": 0.5 to 1}` |

A body without exactly two numbers gets `400 {"error": "features must be [petal_length, petal_width]"}`. Any other path gets `404 {"error": "not found"}`. Every response allows any origin (CORS), so the page can call the API from a file or another port.
