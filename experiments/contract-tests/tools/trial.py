"""Ask Haiku for a test file from the public spec only, one call per (problem, condition, repeat).

Runs on Windows Python because it calls the pinned Windows Claude CLI. No tools, no setting
sources (so no CLAUDE.md, hooks or skills), no saved session. Existing outputs are kept, so a
rerun resumes. Usage: [TRIAL_CONDITIONS=a,b] trial.py <repeats> [problem ...]
"""

import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
CLAUDE = r"C:\tmp\h6\bin\claude.exe"
PROBLEMS = ("etl_pipeline", "file_backup", "layered_config_synthesizer")
CONDITIONS = ("baseline", "procedure", "inferred")


def spec_text(problem):
    text = (HERE / "pinned" / "prompts" / f"{problem}-part_1.md").read_text(encoding="utf-8")
    return text.split("Your task is:", 1)[1].strip()


def prompt(problem, condition):
    frame = (HERE / "contract" / "frame.md").read_text(encoding="utf-8")
    instruction = (HERE / "contract" / f"{condition}.md").read_text(encoding="utf-8").strip()
    return frame.replace("{instruction}", instruction).replace("{spec}", spec_text(problem))


def run_one(problem, condition, repeat, workdir):
    out = HERE / "trial" / problem / f"{condition}-{repeat}"
    if (out / "response.json").exists():
        return
    out.mkdir(parents=True, exist_ok=True)
    text = prompt(problem, condition)
    (out / "prompt.md").write_text(text, encoding="utf-8")
    cmd = [CLAUDE, "-p", "--model", "claude-haiku-5-5", "--effort", "high", "--tools", "",
           "--setting-sources", "", "--no-session-persistence", "--output-format", "json"]
    start = time.time()
    proc = subprocess.run(cmd, input=text, capture_output=True, text=True, encoding="utf-8",
                          cwd=workdir, timeout=900)
    response = json.loads(proc.stdout)
    response["elapsedSeconds"] = round(time.time() - start, 1)
    (out / "response.json").write_text(json.dumps(response, indent=1), encoding="utf-8")
    result = response.get("result") or ""
    block = re.search(r"```python\n(.*?)```", result, re.S)
    (out / "suite.py").write_text(block.group(1) if block else "", encoding="utf-8")
    (out / "notes.md").write_text(result[block.end():].strip() if block else result, encoding="utf-8")
    usage = response.get("usage", {})
    print(f"{problem} {condition}-{repeat}: {response['elapsedSeconds']}s out={usage.get('output_tokens')} "
          f"suite={'yes' if block else 'NO'}", flush=True)


def main():
    repeats = int(sys.argv[1])
    problems = sys.argv[2:] or PROBLEMS
    workdir = Path(r"C:\Users\james\AppData\Local\Temp\claude\da66fbc5e7aa2255"
                   r"\06419c61-c7ae-4633-b76d-f5af47b9db8b\scratchpad\empty")
    workdir.mkdir(parents=True, exist_ok=True)
    # Interleave conditions so a stop part-way leaves matched pairs.
    conditions = os.environ.get("TRIAL_CONDITIONS", ",".join(CONDITIONS)).split(",")
    for repeat in range(1, repeats + 1):
        for problem in problems:
            for condition in conditions:
                run_one(problem, condition, repeat, workdir)


if __name__ == "__main__":
    main()
