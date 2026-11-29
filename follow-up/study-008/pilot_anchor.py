"""Compare the archived Linux Codex DAG checkpoints with the matching live Claude checkpoints."""

import json

from scbench_grade import HERE, LIVE, PILOT, PLAN, digest, evaluation_rows, save


def pilot_row(row):
    metrics = row["scbench"] or {}
    usage = row["usage"] or {}
    totals = usage.get("totals")
    raw = totals["input_tokens"] + totals["output_tokens"] if totals else None
    native_total = sum(s["usage"]["total_tokens"] for s in usage["sessions"].values()) if usage.get("sessions") else None
    if raw != native_total:
        raise ValueError("Pilot input and output do not reconcile to the native session totals")
    return {"arm": row["arm"], "checkpoint": row["checkpoint"], "passed": metrics.get("passed_tests"),
            "collected": metrics.get("total_tests"), "gradedAfterTimeout": row["gradedAfterTimeout"],
            "rawTokens": raw, "nativeTotalTokens": native_total}


def overlap(before, after):
    common = before.keys() & after.keys()
    return {"common": len(common), "pilotOnly": sorted(before.keys() - after.keys()),
            "liveOnly": sorted(after.keys() - before.keys()),
            "passedInBoth": sum(before[k] == after[k] == "passed" for k in common),
            "failedInBoth": sorted(k for k in common if before[k] == after[k] == "failed"),
            "failedThenPassed": sorted(k for k in common if before[k] == "failed" and after[k] == "passed"),
            "passedThenFailed": sorted(k for k in common if before[k] == "passed" and after[k] == "failed")}


def build():
    protocol = PILOT / "campaign/protocol.json"
    checkpoints = PILOT / "dag-analysis/checkpoints.json"
    config = json.loads(protocol.read_text())
    if (config["runnerCommit"], config["catalogCommit"]) != (PLAN["runner"], PLAN["catalog"]):
        raise ValueError("The pilot and live evaluation revisions differ")
    results, pairs = [], []
    live_arms = {"stock": "stock", "deployed": "everyday"}
    for row in json.loads(checkpoints.read_text()):
        if row["problem"] != "dag_execution":
            continue
        result = pilot_row(row)
        results.append(result)
        if result["collected"] is None or row["arm"] not in live_arms:
            continue
        identifier = f"dag_execution-{row['checkpoint']}-{live_arms[row['arm']]}"
        grade = LIVE / "grades" / f"{identifier}.json"
        receipt = LIVE / f"{identifier}.json"
        live = json.loads(grade.read_text())
        if not live["valid"]:
            raise ValueError(f"Invalid live grade for {identifier}")
        pairs.append({"id": identifier, "liveGradeSha256": digest(grade), "liveReceiptSha256": digest(receipt),
                      "liveRawTokens": json.loads(receipt.read_text())["usage"]["tokens"]["total"],
                      **overlap(evaluation_rows(row["rawEvaluation"]), live["tests"])})
    data = {"protocolSha256": digest(protocol), "checkpointsSha256": digest(checkpoints),
            "pilot": {k: config[k] for k in ("codexVersion", "model", "reasoning", "checkpointSeconds", "arms")},
            "runner": PLAN["runner"], "catalog": PLAN["catalog"], "pilotRows": results, "pairedOutcomes": pairs}
    save(HERE / "pilot-dag.json", data)


if __name__ == "__main__":
    build()
