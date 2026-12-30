"""SlopCodeBench's own prompts and grader, unchanged. Runs in WSL as the normal user; see README.md.

Graded programs run in a bubblewrap sandbox: no network, no Windows drives and no home folder.

usage: coding_grade.py render <folder>        write each problem's prompts and starting files
       coding_grade.py render-practice <folder>   prepare only file_backup and etl_pipeline
       coding_grade.py grade <jobs.json>      grade saved folders: [{"source", "problem", "checkpoint", "out"}]
       coding_grade.py check                  show what a program can reach from inside the sandbox
       coding_grade.py calibrate <out.json>   three gradings of good, older and broken practice programs
"""
import json, os, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HOME = Path.home() / 'scbench'
RUNNER, CATALOG, CACHE = HOME / 'runner', HOME / 'catalog', HOME / 'uv-cache'
PINS = {RUNNER: 'de70a479acce7b565d2d0c772f48d7c881c15510', CATALOG: '9cd9ca3a51c3d3e2a99d2488a25baf73a2204451'}
UV = 'uv 0.9.18'
ENVIRONMENT = Path(__file__).resolve().parent / 'scbench-environment.yaml'
PRACTICE = ['dag_execution', 'etl_pipeline', 'database_migration', 'file_backup']
PROBLEMS = [*PRACTICE, 'sith', 'eve_jump_planner', 'circuit_eval', 'metric_transform_lang',
            'log_query', 'cfgpipe', 'rejector', 'code_search', 'l2m', 'eve_route_planner']
# What a set-up adds to a project is not the submission.
IGNORE = {'.git', '.venv', '__pycache__', '.pytest_cache', 'CLAUDE.md', 'AGENTS.md', 'task_list', '.claude', '.codex', '.agents', '.superpowers', 'QUEUE.md', 'items', 'docs', 'Microsoft'}


def check_pins():
    for repo, commit in PINS.items():
        assert subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=repo, text=True).strip() == commit, repo
    assert subprocess.check_output([HOME / 'bin/uv', '--version'], text=True).startswith(UV)


def sandbox(work, command):
    """The command as bubblewrap runs it: it can write only its own work folder and a throwaway copy of the package cache."""
    shown = ['/usr', '/etc', RUNNER, CATALOG, HOME / 'bin', HOME / 'python']
    links = [part for name in ('bin', 'lib', 'lib64', 'sbin') for part in ('--symlink', 'usr/' + name, '/' + name)]
    env = {'PATH': f"{RUNNER / '.venv/bin'}:{HOME / 'bin'}:/usr/bin:/bin", 'HOME': work / 'home', 'LANG': 'C.UTF-8', 'UV_CACHE_DIR': CACHE, 'UV_LINK_MODE': 'copy',
           'UV_PYTHON_INSTALL_DIR': HOME / 'python', 'UV_OFFLINE': '1', 'UV_PYTHON': '3.12', 'SCBENCH_PROBLEMS_PATH': CATALOG, 'SCBENCH_HOME': work / 'home'}
    return [str(part) for part in ['bwrap', '--unshare-all', '--die-with-parent', '--new-session', '--clearenv', *links,
            *(part for folder in shown for part in ('--ro-bind', folder, folder)), '--proc', '/proc', '--dev', '/dev', '--tmpfs', '/tmp',
            '--overlay-src', CACHE, '--tmp-overlay', CACHE, '--bind', work, work, '--chdir', RUNNER,
            *(part for name, value in env.items() for part in ('--setenv', name, value)), *command]]


def online(folder):
    return {'PATH': '/usr/bin:/bin', 'HOME': str(folder), 'UV_CACHE_DIR': str(CACHE), 'UV_PYTHON_INSTALL_DIR': str(HOME / 'python'), 'UV_PYTHON': '3.12', 'UV_NO_BUILD': '1'}


def fetch_test_tools(problems):
    """Downloads what the official tests import, as each problem's own configuration lists it."""
    from slop_code.entrypoints.commands.common import load_problem_config_or_exit
    from slop_code.evaluation.pytest_runner import PytestRunner
    for name in sorted(set(problems)):
        wanted = [*PytestRunner.TEST_DEPENDENCIES, *(load_problem_config_or_exit(CATALOG / name, name).test_dependencies or [])]
        command = [HOME / 'bin/uvx', *(f'--with={package}' for package in wanted), 'pytest', '--version']
        # The package site drops about half its connections from this PC.
        if not any(subprocess.run(command, env=online(HOME), capture_output=True, timeout=300).returncode == 0 for _ in range(5)):
            raise SystemExit('Could not download the test tools for ' + name)


def fetch_packages(source):
    """Downloads what a program lists, before any of its code runs. Ready-made packages only, so nothing is executed here."""
    wanted = source / 'requirements.txt'
    if not wanted.is_file() or not wanted.read_text().strip():
        return
    with tempfile.TemporaryDirectory(prefix='fetch-', dir=HOME) as folder:
        shutil.copy2(wanted, folder)
        subprocess.run([HOME / 'bin/uv', 'init', '-q', '--name', 'fetch'], cwd=folder, env=online(folder), capture_output=True, timeout=60)
        for _ in range(5):
            if subprocess.run([HOME / 'bin/uv', 'add', '-q', '-r', 'requirements.txt'], cwd=folder, env=online(folder), capture_output=True, timeout=180).returncode == 0:
                return


def render(folder, problems=PROBLEMS):
    from slop_code.entrypoints.commands.common import load_problem_config_or_exit
    from slop_code.entrypoints.commands.render_prompts import _process_problem
    from slop_code.entrypoints.config.loader import resolve_environment
    environment, template = resolve_environment(str(ENVIRONMENT)), (RUNNER / 'configs/prompts/just-solve.jinja').read_text()
    for name in problems:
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
        (work / 'home').mkdir()
        shutil.copy2(ENVIRONMENT, work / 'environment.yaml')
        fetch_packages(source)
        done = subprocess.run(sandbox(work, [RUNNER / '.venv/bin/slop-code', '-q', 'eval-snapshot', source, '--save-dir', out, '--problem-name', job['problem'],
                                             '--checkpoint', str(job['checkpoint']), '--env-config', work / 'environment.yaml']), capture_output=True, text=True, timeout=360)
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


REACH = """import os, socket
for name in %r:
    try: print(name, 'open,', len(os.listdir(name)), 'entries')
    except OSError: print(name, 'blocked')
try: socket.create_connection(('1.1.1.1', 443), 5); print('network open')
except OSError: print('network blocked')
"""


def check():
    """The first four must be blocked. The last shows the probe can see a folder it is allowed to see."""
    with tempfile.TemporaryDirectory(prefix='reach-', dir=HOME) as work:
        hidden = ['/mnt/c', '/mnt/c/Users', str(Path.home() / '.ssh'), str(Path.home() / '.bashrc'), work]
        print(subprocess.run(sandbox(Path(work), ['/usr/bin/python3', '-c', REACH % hidden]), capture_output=True, text=True, timeout=60, check=True).stdout, end='')


def calibrate(out):
    """Checkpoint 2 of each practice problem: the authors' program, their program from before the change, and one that does nothing."""
    with tempfile.TemporaryDirectory(prefix='calibrate-', dir=HOME) as folder:
        jobs = []
        for problem in PRACTICE:
            solutions = CATALOG / problem / 'solutions'
            programs = {'good': solutions / 'checkpoint_2', 'older': solutions / 'checkpoint_1', 'broken': Path(folder) / problem}
            shutil.copytree(programs['good'], programs['broken'])
            for file in programs['broken'].rglob('*.py'):
                file.write_text('raise SystemExit(0)\n')
            jobs += [{'source': str(source), 'problem': problem, 'checkpoint': 2, 'program': name, 'round': n, 'out': f'{folder}/{problem}-{name}-{n}.json'}
                     for name, source in programs.items() if source.is_dir() for n in (1, 2, 3)]
        fetch_test_tools(PRACTICE)
        with ThreadPoolExecutor(6) as pool:
            results = list(pool.map(grade, jobs))
        Path(out).write_text(json.dumps(results, indent=1) + '\n')
        for problem in PRACTICE:
            counts = {name: [r.get('passed') if r['valid'] else None for r in results if r['problem'] == problem and r['program'] == name] for name in ('good', 'older', 'broken')}
            print(problem, 'of', max(r.get('collected') or 0 for r in results if r['problem'] == problem), counts)


def main(args):
    commands = ('render', 'render-practice', 'grade', 'calibrate')
    if args != ['check'] and (len(args) != 2 or args[0] not in commands):
        raise SystemExit(__doc__)
    check_pins()
    mode, *rest = args
    if mode == 'render':
        render(Path(rest[0]))
    elif mode == 'render-practice':
        render(Path(rest[0]), ['file_backup', 'etl_pipeline'])
    elif mode == 'check':
        check()
    elif mode == 'calibrate':
        calibrate(rest[0])
    elif mode == 'grade':
        jobs = json.loads(Path(rest[0]).read_text())
        fetch_test_tools(job['problem'] for job in jobs)
        with ThreadPoolExecutor(2) as pool:
            for r in pool.map(grade, jobs):
                print(r['problem'], r['checkpoint'], f"{r.get('passed')} of {r.get('collected')}" if r['valid'] else 'NOT GRADED: ' + str(r['error']))


if __name__ == '__main__':
    main(sys.argv[1:])
