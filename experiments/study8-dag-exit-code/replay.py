"""Try a second spelling of the DAG exit-code variable on three disposable snapshots."""

from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'follow-up/study-008'))
from scbench_grade import IGNORE, LIVE, digest, grade, save


def add_alias(source):
    edits = {'"stderr", "exit code")': '"stderr", "exit code", "exit_code")',
             'node.name == "exit code"': 'node.name in ("exit code", "exit_code")'}
    for old, new in edits.items():
        if source.count(old) != 1:
            raise ValueError(f'Snapshot does not match expected source: {old}')
        source = source.replace(old, new)
    return source


def changed_results(original, trial, variant):
    if not trial['valid'] or trial['tests'].keys() != original.keys():
        raise ValueError(f'Test collection differed on the {variant} snapshot')
    changes = {name: [status, trial['tests'][name]] for name, status in original.items() if status != trial['tests'][name]}
    if variant == 'unchanged' and changes:
        raise ValueError('The unchanged replay differs from the original grade')
    return changes


def replay(checkpoint):
    name = f'dag_execution-{checkpoint}-everyday'
    snapshot = LIVE / 'snapshots' / name
    original = json.loads((LIVE / 'grades' / f'{name}.json').read_text())
    recorded = json.loads((LIVE / f'{name}.json').read_text())['timing']['after']
    relative = 'pipe_runner/functions.py'
    if digest(snapshot / relative) != recorded[relative] or not original['valid']:
        raise ValueError(f'Source or official grade is unavailable for {name}')
    result = {'checkpoint': checkpoint, 'originalSourceSha256': recorded[relative], 'originalGradeHash': original['evaluationHash']}
    with TemporaryDirectory(prefix='dag-exit-alias-') as temporary:
        for variant in ('unchanged', 'alias'):
            folder = Path(temporary) / variant
            source = folder / 'source'
            shutil.copytree(snapshot, source, ignore=lambda path, names: [n for n in names if n in IGNORE or (Path(path) / n).is_symlink()])
            file = source / relative
            if variant == 'alias':
                file.write_bytes(add_alias(file.read_bytes().decode('utf-8')).encode('utf-8'))
            trial = grade(source, folder / 'grade', 'dag_execution', checkpoint)
            changes = changed_results(original['tests'], trial, variant)
            result[variant] = {'sourceSha256': digest(file), 'passed': trial['metrics']['passed_tests'],
                               'collected': trial['collected'], 'changedOutcomes': changes, 'gradeHash': trial['evaluationHash']}
    return result


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as pool:
        results = list(pool.map(replay, (1, 2, 3)))
    save(HERE / 'results.json', results)
    for r in results:
        print(r['checkpoint'], r['unchanged']['passed'], r['alias']['passed'], r['alias']['changedOutcomes'])
