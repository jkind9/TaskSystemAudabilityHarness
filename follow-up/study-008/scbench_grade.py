"""Render the pinned public tasks and grade saved work with the pilot's Linux runner."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path


HERE = Path(__file__).resolve().parent
PLAN = json.loads((HERE / "slop.json").read_text())
PILOT = Path("/tmp/harness-scbench-20261128")
RUNNER = PILOT / "runner"
CATALOG = PILOT / "catalog"
WORK = Path("/tmp") / PLAN["id"]
SHARED = Path("/mnt/c/tmp/h6")
MATERIAL = SHARED / (PLAN["id"] + "-inputs")
LIVE = SHARED / PLAN["id"]
ENVIRONMENT = HERE / "scbench-environment.yaml"
IGNORE = {".git", ".venv", "__pycache__", ".pytest_cache", ".mypy_cache", ".ruff_cache",
          "node_modules", "CLAUDE.md", "AGENTS.md", "task_list", ".claude"}


def save(target, value):
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", dir=target.parent, delete=False) as temp:
        json.dump(value, temp, indent=2)
        temp.write("\n")
    Path(temp.name).replace(target)


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def output(*cmd, cwd=None):
    return subprocess.check_output(cmd, cwd=cwd, text=True, timeout=45).strip()


def grader_env():
    return {**os.environ, "PATH": os.pathsep.join((str(PILOT), str(RUNNER / ".venv/bin"), os.environ["PATH"])),
            "SCBENCH_PROBLEMS_PATH": str(CATALOG), "SCBENCH_HOME": str(WORK / "home")}


def public_inputs():
    from slop_code.entrypoints.commands.common import load_problem_config_or_exit
    from slop_code.entrypoints.commands.render_prompts import _process_problem
    from slop_code.entrypoints.config.loader import resolve_environment

    for key, repo in (("runner", RUNNER), ("catalog", CATALOG)):
        if output("git", "rev-parse", "HEAD", cwd=repo) != PLAN[key] or output("git", "diff", "HEAD", "--name-only", cwd=repo):
            raise ValueError(f"Wrong or modified {key} checkout")
    if output("docker", "image", "inspect", "-f", "{{.Id}}", "slop-code:python3.12-scbench-pilot") != PLAN["gradeImage"]:
        raise ValueError("Grade image differs from the pilot")
    env = resolve_environment(str(ENVIRONMENT))
    template = (RUNNER / "configs/prompts/just-solve.jinja").read_text()
    manifest = {}
    for name, count in PLAN["problems"].items():
        directory = CATALOG / name
        config = load_problem_config_or_exit(directory, name)
        prompts = MATERIAL / name / "prompts"
        if _process_problem(config, template, env, prompts) != count:
            raise ValueError(f"Checkpoint count changed for {name}")
        assets = MATERIAL / name / "assets"
        assets.mkdir(parents=True, exist_ok=True)
        for key, spec in (config.static_assets or {}).items():
            source = (directory / spec.path).resolve()
            source.relative_to(directory)
            dest = assets / key
            if source.is_dir():
                shutil.copytree(source, dest, dirs_exist_ok=True)
            else:
                shutil.copy2(source, dest)
        manifest[name] = {p.relative_to(MATERIAL / name).as_posix(): digest(p)
                          for p in sorted((MATERIAL / name).rglob("*")) if p.is_file()}
    for n in (1, 2, 3):
        source = PILOT / f"outputs/dag_execution/stock/dag_execution/checkpoint_{n}/prompt.txt"
        if source.read_text().rstrip() != (MATERIAL / f"dag_execution/prompts/part_{n}.md").read_text().rstrip():
            raise ValueError(f"DAG checkpoint {n} does not match the pilot prompt")
    save(MATERIAL / "manifest.json", {"runner": PLAN["runner"], "catalog": PLAN["catalog"],
                                     "image": PLAN["gradeImage"], "environment": digest(ENVIRONMENT),
                                     "dagPilotPromptsMatched": 3, "files": manifest})
    print("Rendered 21 distinct checkpoint prompts; all three pilot DAG prompts matched.", flush=True)


def evaluation_rows(raw):
    tests = {}
    for group, outcomes in (raw.get("tests") or {}).items():
        for outcome in ("passed", "failed", "skipped", "error", "errors"):
            for name in outcomes.get(outcome, []):
                tests[f"{group}/{name}"] = outcome
    return tests


def source_quality(snapshot):
    from slop_code.metrics.checkpoint.driver import SCB_CHECK_VERSION
    command = [PILOT / "uvx", "--offline", f"scb-check=={SCB_CHECK_VERSION}", "check", "--report", "--include-all", snapshot]
    try:
        run = subprocess.run(command, cwd=RUNNER, capture_output=True, timeout=120, text=True)
        if run.returncode:
            return {"qualityError": run.stderr[-500:]}
        return {"quality": json.loads(run.stdout)}
    except (subprocess.TimeoutExpired, ValueError) as exc:
        return {"qualityError": str(exc)}


def grade(snapshot, output_dir, name, number, quality=False):
    from slop_code.metrics.checkpoint.extractors import get_evaluation_metrics

    output_dir.mkdir(parents=True, exist_ok=True)
    log = output_dir / "runner.log"
    cmd = [RUNNER / ".venv/bin/slop-code", "-q", "eval-snapshot", snapshot, "--save-dir", output_dir,
           "--problem-name", name, "--checkpoint", str(number), "--env-config", ENVIRONMENT]
    error = None
    with log.open("w") as stream:
        try:
            run = subprocess.run(cmd, cwd=RUNNER, env=grader_env(), stdout=stream, stderr=subprocess.STDOUT, timeout=360)
            if run.returncode:
                error = f"grader exit {run.returncode}"
        except subprocess.TimeoutExpired:
            error = "grader timeout"
    raw_file = output_dir / "evaluation.json"
    raw = json.loads(raw_file.read_text()) if raw_file.is_file() else {}
    valid = bool(raw and not raw.get("infrastructure_failure") and raw.get("pytest_collected") and not error)
    result = {"problem": name, "checkpoint": number, "valid": valid, "error": error or raw.get("infrastructure_failure") or None,
              "collected": raw.get("pytest_collected"), "tests": evaluation_rows(raw),
              "evaluationHash": digest(raw_file) if raw_file.is_file() else None,
              "metrics": get_evaluation_metrics(output_dir) if valid else None}
    if quality:
        result.update(source_quality(snapshot))
    save(output_dir / "summary.json", result)
    return result


def control_job(job):
    name, number, kind = job
    directory = WORK / "controls" / name / f"{kind}-{number}"
    summary = directory / "grade/summary.json"
    if summary.exists() and json.loads(summary.read_text()).get("valid"):
        return json.loads(summary.read_text())
    snapshot = directory / "source"
    snapshot.mkdir(parents=True, exist_ok=True)
    if kind == "reference":
        shutil.copytree(CATALOG / name / f"solutions/checkpoint_{number}", snapshot, dirs_exist_ok=True)
    else:
        (snapshot / "requirements.txt").touch()
    result = grade(snapshot, directory / "grade", name, number)
    return result


def controls():
    jobs = [(name, 1, kind) for name in PLAN["problems"] for kind in ("reference", "empty")]
    jobs += [(name, number, "reference") for name, count in PLAN["problems"].items() for number in range(2, count + 1)]
    with ThreadPoolExecutor(max_workers=3) as pool:
        futures = {pool.submit(control_job, job): job for job in jobs}
        rows = {}
        for future in as_completed(futures):
            name, number, kind = futures[future]
            result = future.result()
            metrics = result["metrics"] or {}
            key = f"{name}/{number}/{kind}"
            rows[key] = {k: result[k] for k in ("valid", "error", "collected", "evaluationHash")}
            rows[key].update({k: metrics.get(k) for k in ("passed_tests", "total_tests", "strict_pass_rate")})
            rows[key]["exceptions"] = {test: state for test, state in result["tests"].items()
                                       if (state != "passed" if kind == "reference" else state == "passed")}
            if kind == "reference":
                rows[key].update(source_quality(CATALOG / name / f"solutions/checkpoint_{number}"))
            save(MATERIAL / "controls.json", rows)
            print(key, rows[key]["passed_tests"], "/", rows[key]["total_tests"], result["error"], flush=True)


def live(name, number, arm, replay=False):
    if name not in PLAN["problems"] or number not in range(1, PLAN["problems"][name] + 1) or arm not in PLAN["arms"]:
        raise ValueError("Unknown checkpoint or profile")
    key = f"{name}-{number}-{arm}"
    source = LIVE / "snapshots" / key
    directory = WORK / ("replays" if replay else "live") / key
    clean = directory / "source"
    if not clean.exists():
        shutil.copytree(source, clean, ignore=lambda folder, names: [n for n in names if n in IGNORE or (Path(folder) / n).is_symlink()])
    result = grade(clean, directory / "grade", name, number, quality=not replay)
    save(LIVE / ("replays" if replay else "grades") / (key + ".json"), result)
    print(key, result["valid"], (result["metrics"] or {}).get("strict_pass_rate"), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("prepare", "controls", "grade", "replay"))
    parser.add_argument("checkpoint", nargs="*")
    args = parser.parse_args()
    os.environ.update(grader_env())
    WORK.mkdir(parents=True, exist_ok=True)
    if args.action == "prepare":
        public_inputs()
    elif args.action == "controls":
        controls()
    else:
        problem, checkpoint, profile = args.checkpoint
        live(problem, int(checkpoint), profile, args.action == "replay")
