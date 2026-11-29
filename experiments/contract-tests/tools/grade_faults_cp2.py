"""Grade the checkpoint 2 faults with the hidden checkpoint 1+2 tests; writes results/fault-grades-cp2.json."""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import HERE, hidden_grade  # noqa: E402
from faults import FAULTS_CP2, OUT  # noqa: E402

report = {}
for problem, fid, spec, *_rest, what in FAULTS_CP2:
    got = hidden_grade(problem, 2, OUT / problem / fid)
    failed = sorted(k for k, v in got.items() if v == "fail")
    report[fid] = {"problem": problem, "spec": spec, "what": what, "hiddenFailed": failed, "collected": len(got)}
    print(f"{fid:32s} hidden failures {len(failed):2d}/{len(got)} (cp1 checks: {sum(k.startswith('checkpoint_1/') for k in failed)})", flush=True)
(HERE / "results" / "fault-grades-cp2.json").write_text(json.dumps(report, indent=1) + "\n")
