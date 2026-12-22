"""Score runs with DISCERN's own unmodified graders.

usage: python grade.py <store> <run folder>...     score finished runs; writes grade.json in each
       python grade.py <store> --published         regrade the authors' answers and compare scores
A run folder holds run.json ({"task": id}), answer.json, events.jsonl and, for some tasks, produced.csv.
"""
import glob, json, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor


def read_trace(file):
    """DISCERN's code trace (what ran and what it printed) from a client's event log."""
    calls, trace = {}, []
    for line in open(file, encoding='utf8') if os.path.exists(file) else []:
        try:
            event = json.loads(line)
        except ValueError:
            continue
        content = (event.get('message') or {}).get('content')
        for block in content if isinstance(content, list) else []:
            if block.get('type') == 'tool_use':
                calls[block['id']] = json.dumps(block['input'], ensure_ascii=False)
            elif block.get('type') == 'tool_result' and block['tool_use_id'] in calls:
                out = block.get('content')
                trace.append({'code': calls[block['tool_use_id']], 'stdout': out if isinstance(out, str) else json.dumps(out)})
        item = event.get('item') or {}
        if event.get('type') == 'item.completed' and item.get('type') in ('command_execution', 'file_change'):
            trace.append({'code': str(item.get('command') or json.dumps(item.get('changes'))), 'stdout': str(item.get('aggregated_output') or '')})
    return trace


def final_text(file):
    """The worker's last message, which is where DISCERN itself looks for the answer."""
    text = ''
    for line in open(file, encoding='utf8') if os.path.exists(file) else []:
        try:
            event = json.loads(line)
        except ValueError:
            continue
        item = event.get('item') or {}
        if event.get('type') == 'result':
            text = event.get('result') or ''
        elif event.get('type') == 'item.completed' and item.get('type') == 'agent_message':
            text = item.get('text') or ''
    return text


def load_parser(bench):
    """DISCERN's own reader, which forgives slips such as one bracket too many."""
    source = open(os.path.join(bench, 'run_level.py'), encoding='utf8').read()
    space = {'json': json, 're': re}
    exec(source[source.index('def parse(raw):'):source.index('\nC = cfg(LEVEL)')], space)
    return space['parse']


def read_answer(folder, parse):
    """answer.json if it can be read, else the last message."""
    file = os.path.join(folder, 'answer.json')
    saved = open(file, encoding='utf-8-sig', errors='replace').read() if os.path.exists(file) else ''
    # A queue's last message is about its last item, so only a session with one task may fall back to it.
    for text in (saved, final_text(os.path.join(folder, 'events.jsonl'))):
        answer = parse(text) if '{' in text else None
        if isinstance(answer, dict) and not answer.get('_noncompliant'):
            return answer
    return {'_noncompliant': True}


def score(bench, task, answer, trace, model='run'):
    """Run the task's grader on one answer, in a temporary folder."""
    with tempfile.TemporaryDirectory() as run:
        # The authors' absolute folder appears in some entries. The grader runs inside bench, so drop it.
        text = open(os.path.join(bench, task['run_dir'], 'manifest.json'), encoding='utf8').read()
        manifest = json.loads(text.replace('/workspace/discern-benchmark/', ''))
        entry = next(m for m in manifest if m['cell'] == task['cell'])
        name = f"out_cell{task['cell']:03d}"
        entry['agent_output'] = f'{run}/{name}.json'.replace('\\', '/')
        json.dump([entry], open(os.path.join(run, 'manifest.json'), 'w'))
        json.dump(answer, open(f'{run}/{name}_{model}.json', 'w'))
        json.dump({'code_trace': trace}, open(f'{run}/{name}_{model}.trace.json', 'w'))
        done = subprocess.run([sys.executable, '-X', 'utf8', task['grader'], run, model], cwd=bench, capture_output=True, text=True, encoding='utf8')
        found = glob.glob(os.path.join(run, f'graded_*{model}.json'))
        # The nuclear grader saves its scores, then fails to print an average for a lone clean task.
        if len(found) != 1:
            raise RuntimeError(f"{task['id']}: grader failed: {done.stderr[-600:]}")
        rows = json.load(open(found[0], encoding='utf8'))
        rows = rows['scores'] if isinstance(rows, dict) else rows
        assert len(rows) == 1, task['id']
        return {'score': rows[0].get('score', rows[0].get('core_score')), 'detail': rows[0]}


def grade_run(bench, tasks, folder):
    task = tasks[json.load(open(os.path.join(folder, 'run.json'), encoding='utf8'))['task']]
    answer = read_answer(folder, load_parser(bench))
    if task['persist']:
        produced = os.path.abspath(os.path.join(folder, 'produced.csv'))
        answer['output_path'] = produced if os.path.exists(produced) else None
    # Queue items share the session's log one folder up. The graders only count its commands.
    log = next((f for f in (os.path.join(folder, 'events.jsonl'), os.path.join(folder, '..', 'events.jsonl')) if os.path.exists(f)), '')
    result = score(bench, task, answer, read_trace(log))
    result.update(task=task['id'], clean=task['clean'], answered='_noncompliant' not in answer)
    json.dump(result, open(os.path.join(folder, 'grade.json'), 'w', encoding='utf8'), indent=1)
    return result


def published(bench, tasks):
    jobs = []
    for task in tasks.values():
        run = os.path.join(bench, task['run_dir'])
        for file in glob.glob(os.path.join(run, 'graded_*.json')):
            model = re.sub(r'^graded_((task2|signaleda)_)?', '', os.path.basename(file))[:-5]
            out = os.path.join(run, f"out_cell{task['cell']:03d}_{model}.json")
            if not model.startswith('sim') and os.path.exists(out):
                jobs.append((task, model, file, out))

    def one(job):
        task, model, file, out = job
        rows = json.load(open(file, encoding='utf8'))
        rows = rows['scores'] if isinstance(rows, dict) else rows
        theirs = [r for r in rows if r.get('cell', task['cell']) == task['cell'] and (r.get('world') or r.get('world_label')) == task['world']]
        answer = json.load(open(out, encoding='utf8'))
        if answer.get('output_path'):
            answer['output_path'] = os.path.join(bench, task['run_dir'], 'produced', os.path.basename(answer['output_path'].replace('\\', '/')))
        trace_file = out[:-5] + '.trace.json'
        trace = json.load(open(trace_file, encoding='utf8')).get('code_trace') or [] if os.path.exists(trace_file) else []
        ours = score(bench, task, answer, trace, model)['score']
        return task['id'], model, ours, theirs[0].get('score', theirs[0].get('core_score')) if theirs else None

    with ThreadPoolExecutor(10) as pool:
        return list(pool.map(one, jobs))


if __name__ == '__main__':
    store = os.path.abspath(sys.argv[1])
    bench = os.path.join(store, 'bench')
    tasks = {t['id']: t for t in json.load(open(os.path.join(store, 'index.json'), encoding='utf8'))['tasks']}
    if sys.argv[2:] == ['--published']:
        rows = published(bench, tasks)
        json.dump(rows, open(os.path.join(store, 'published.json'), 'w'), indent=0)
        wrong = [r for r in rows if r[2] != r[3]]
        print(len(rows) - len(wrong), 'of', len(rows), 'published scores reproduced')
        for r in wrong:
            print(*r)
        sys.exit(bool(wrong))
    with ThreadPoolExecutor(8) as pool:
        for r in pool.map(lambda f: grade_run(bench, tasks, f), sys.argv[2:]):
            print(r['task'], r['score'])
