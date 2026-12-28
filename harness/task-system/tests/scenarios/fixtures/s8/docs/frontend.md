# Using the flower classifier page

1. Start the API: `python api/server.py` (port 8000).
2. Open `ui/index.html` in a browser. For an API on another address, add `?api=http://host:port` to the page's address.
3. Enter the petal length and width in cm, then press Classify.

The page shows the species and the model's confidence, for example "versicolor (77% confident)" for 4.4 x 1.4 cm. If the API rejects the input, the page shows "Error: " and the API's message. `node ui/check_client.js <api url> <length> <width>` prints the same text without a browser.
