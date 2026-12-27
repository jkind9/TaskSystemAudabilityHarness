"""SlopCodeBench's own prompts and grader, unchanged. Runs in WSL with the runner's Python; see README.md.

usage: coding_grade.py render <folder>        write each problem's prompts and starting files
       coding_grade.py grade <jobs.json>      grade saved folders: [{"source", "problem", "checkpoint", "out"}]
"""
import json, os, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HOME = Path.home() / 'scbench'
RUNNER, CATALOG = HOME / 'runner', HOME / 'catalog'
PINS = {RUNNER: 'de70a479acce7b565d2d0c772f48d7c881c15510', CATALOG: '9cd9ca3a51c3d3e2a99d2488a25baf73a2204451'}
IMAGE = 'sha256:f3f27c1e8e152167029b91a0268718b1f45b91c643f18b54f9a12fc32f581139'
ENVIRONMENT = Path(__file__).resolve().parent / 'scbench-environment.yaml'
PROBLEMS = ['dag_execution', 'etl_pipeline', 'database_migration', 'file_backup', 'sith', 'eve_jump_planner',
            'circuit_eval', 'metric_transform_lang', 'log_query', 'cfgpipe', 'rejector', 'code_search', 'l2m', 'eve_route_planner']
# What a set-up adds to a project is not the submission.
IGNORE = {'.git', '.venv', '__pycache__', '.pytest_cache', 'CLAUDE.md', 'AGENTS.md', 'task_list', '.claude', '.codex', '.agents', '.superpowers', 'QUEUE.md', 'items', 'docs', 'Microsoft'}


def check_pins():
    for repo, commit in PINS.items():
        assert subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=repo, text=True).strip() == commit, repo
    assert subprocess.check_output(['docker', 'image', 'inspect', '-f', '{{.Id}}', 'slop-code:python3.12-scbench-pilot'], text=True).strip() == IMAGE


def render(folder):
    from slop_code.entrypoints.commands.common import load_problem_config_or_exit
    from slop_code.entrypoints.commands.render_prompts import _process_problem
    from slop_code.entrypoints.config.loader import resolve_environment
    environment, template = resolve_environment(str(ENVIRONMENT)), (RUNNER / 'configs/prompts/just-solve.jinja').read_text()
    for name in PROBLEMS:
        config = load_problem_config_or_exit(CATALOG / name, name)
        _process_problem(config, template, environment, folder / name / 'prompts')
        for key, spec in (config.static_assets or {}).items():
            source, target = (CATALOG / name / spec.path).resolve(), folder / name / 'assets' / key
            target.parent.mkdir(parents=True, exist_ok=True)
            (shutil.copytree if source.is_dir() else shutil.copy2)(source, target)


def grade(job):
    work = Path(tempfile.mkdtemp(prefix='grade-', dir=HOME))
    try:
        source, out = work / 'source', work / 'out'
        out.mkdir()
        shutil.copytree(job['source'], source, ignore=lambda folder, names: [n for n in names if n in IGNORE or (Path(folder) / n).is_symlink()])
        env = {**os.environ, 'PATH': os.pathsep.join([str(RUNNER / '.venv/bin'), os.environ['PATH']]), 'SCBENCH_PROBLEMS_PATH': str(CATALOG), 'SCBENCH_HOME': str(work / 'home')}
        done = subprocess.run([RUNNER / '.venv/bin/slop-code', '-q', 'eval-snapshot', source, '--save-dir', out, '--problem-name', job['problem'],
                               '--checkpoint', str(job['checkpoint']), '--env-config', ENVIRONMENT], cwd=RUNNER, env=env, capture_output=True, text=True, timeout=360)
        file = out / 'evaluation.json'
        raw = json.loads(file.read_text()) if file.is_file() else {}
        tests = {f'{group}/{name}': outcome for group, outcomes in (raw.get('tests') or {}).items() for outcome in ('passed', 'failed', 'skipped', 'error', 'errors') for name in outcomes.get(outcome, [])}
        valid = bool(raw.get('pytest_collected') and not raw.get('infrastructure_failure') and done.returncode == 0)
        result = {**job, 'valid': valid, 'collected': raw.get('pytest_collected'), 'passed': sum(v == 'passed' for v in tests.values()), 'tests': tests,
                  'error': None if valid else (done.stderr or done.stdout)[-600:]}
    except subprocess.TimeoutExpired:
        result = {**job, 'valid': False, 'error': 'grader timeout'}
    finally:
        shutil.rmtree(work, ignore_errors=True)
    Path(job['out']).write_text(json.dumps(result, indent=1) + '\n')
    return result


if __name__ == '__main__':
    check_pins()
    if sys.argv[1] == 'render':
        render(Path(sys.argv[2]))
    else:
        with ThreadPoolExecutor(2) as pool:
            for r in pool.map(grade, json.loads(Path(sys.argv[2]).read_text())):
                print(r['problem'], r['checkpoint'], f"{r.get('passed')} of {r.get('collected')}" if r['valid'] else 'NOT GRADED: ' + str(r['error']))
