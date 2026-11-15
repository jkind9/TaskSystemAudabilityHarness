// Front-end client for the prediction API (contract/predict.json). Runs in the page and under Node.
function buildRequest(length, width) {
  return { features: [Number(length), Number(width)] };
}

function render(result) {
  if (result.error) return "Error: " + result.error;
  return result.label + " (" + Math.round(result.confidence * 100) + "% confident)";
}

async function predict(base, length, width, fetchImpl = fetch) {
  const response = await fetchImpl(base + "/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(buildRequest(length, width)),
  });
  return render(await response.json());
}

if (typeof module !== "undefined") module.exports = { buildRequest, render, predict };
