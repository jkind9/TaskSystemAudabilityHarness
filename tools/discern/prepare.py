"""Download pinned DISCERN files and list its tasks with DISCERN's own prompt text.

usage: python prepare.py <store> [pool ...]     pools: practice (default), held-back
Writes <store>/bench/ and <store>/index.json. Uses only the standard library.
"""
import hashlib, json, os, re, shutil, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

REPO = 'discern-bench-anon/discern-benchmark'
REVISION = 'a7bf6c225d6a2ccf7cc02403484ddfc817d5e75c'
# Left out: histone (21 GB of inputs), protein (2.5 GB model files), ClinVar (Linux-only reader and
# non-commercial CADD scores), and the GWAS family that needs separate software.
POOLS = {
    'practice': {'calorimetry': None, 'nuclear_decay': ['decay_fit'], 'cf_gwas': ['signaleda', 'locus'], 'bulk_rnaseq': None},
    'held-back': {'crispr_screen': None, 'enhancer_activity': None, 'scrna': None},
}


def fetch(store, wanted):
    """Download the pinned files `wanted` accepts. A file counts only once it is complete."""
    listing = os.path.join(store, 'files.json')
    if not os.path.exists(listing):
        url = f'https://huggingface.co/api/datasets/{REPO}/revision/{REVISION}?blobs=true'
        with open(listing, 'wb') as f:
            f.write(urllib.request.urlopen(url, timeout=60).read())
    files = json.load(open(listing, encoding='utf8'))
    assert files['sha'] == REVISION, 'files.json lists another revision'

    def one(entry):
        name = entry['rfilename']
        target = os.path.join(store, 'bench', name)
        if os.path.exists(target) and os.path.getsize(target) == entry['size']:
            return 0
        os.makedirs(os.path.dirname(target), exist_ok=True)
        for attempt in range(5):
            try:
                url = f'https://huggingface.co/datasets/{REPO}/resolve/{REVISION}/{name}'
                data = urllib.request.urlopen(url, timeout=20).read()
                break
            except OSError:
                if attempt == 4:
                    raise
                time.sleep(2 ** attempt)
        assert len(data) == entry['size'], name
        if entry.get('lfs'):
            assert hashlib.sha256(data).hexdigest() == entry['lfs']['sha256'], name
        with open(target + '.part', 'wb') as f:
            f.write(data)
        os.replace(target + '.part', target)
        return 1

    with ThreadPoolExecutor(16) as pool:
        return sum(pool.map(one, [e for e in files['siblings'] if wanted(e['rfilename'])]))


def wanted(tracks):
    root = re.compile(r'[^/]+\.py$')
    track = re.compile(r'tracks/(%s)/(spec\.py$|data/|L2/(?!MetaXcan|predictdb|twas_cys_fib))' % '|'.join(tracks))
    return lambda name: bool(root.match(name) or track.match(name))



def supply_gene_sets(bench):
    """The RNA grader opens a gene-set file the release ships only inside the task inputs."""
    name = 'c5.go.bp.v2023.2.Hs.symbols.gmt'
    target = os.path.join(bench, 'tracks/bulk_rnaseq/data/resources', name)
    os.makedirs(os.path.dirname(target), exist_ok=True)
    shutil.copyfile(os.path.join(bench, 'tracks/bulk_rnaseq/L2/results/bulk_l2_gsea_run/data/cell000', name), target)


def load_level(bench, track, family):
    """DISCERN's own settings for one family: run its runner up to the point where it calls a model."""
    source = open(os.path.join(bench, 'run_level.py'), encoding='utf8').read()
    head, found, _ = source.partition('\nC = cfg(LEVEL)')
    assert found, 'run_level.py changed'
    for name in ('task_spec', 'sandbox_seal', 'models', 'release_paths'):
        sys.modules.pop(name, None)
    old = sys.argv, os.getcwd(), sys.path[:]
    try:
        sys.argv = ['run_level.py', track, family, 'none']
        os.chdir(bench)
        sys.path.insert(0, bench)
        space = {'__name__': 'run_level', '__file__': os.path.join(bench, 'run_level.py')}
        exec(compile(head, 'run_level.py', 'exec'), space)
        return space['SPEC'], space['cfg'](family)
    finally:
        sys.argv, sys.path[:] = old[0], old[2]
        os.chdir(old[1])


def index(store, pools):
    bench = os.path.abspath(os.path.join(store, 'bench'))
    rel = lambda p: os.path.relpath(os.path.join(bench, p), bench).replace('\\', '/')
    sys.path.insert(0, bench)
    import graders
    tasks = []
    for pool in pools:
        for track, families in POOLS[pool].items():
            spec = None
            for family in families or list(load_level(bench, track, 'L1')[0]['L2']):
                spec, level = load_level(bench, track, family)
                run_dir = rel(level['run_dir'])
                docs = [rel(os.path.join(spec['docs_dir'], d)) for d in spec['docs']] if level['docs'] else []
                grader = 'tracks/nuclear_decay/L2/grade_nuclear_decay_l2.py' if track == 'nuclear_decay' else \
                    'tracks/calorimetry/L2/grade_calorimetry_l2.py' if track == 'calorimetry' else graders.grader_for(track, family)
                for m in json.loads(open(os.path.join(bench, run_dir, 'manifest.json'), encoding='utf8').read().replace('/workspace/discern-benchmark/', '')):
                    source = rel(m['agent_input'])
                    name = 'data/' + os.path.basename(re.sub(r'cell\d+', 'world', source))
                    world = m.get('world_label') or m.get('world')
                    tasks.append({
                        'id': f"{track}/{family}/{m['cell']}", 'pool': pool, 'cell': m['cell'], 'world': world,
                        'clean': not m.get('issue_present', world != 'clean'), 'input': source, 'name': name,
                        'docs': [d for d in docs if os.path.exists(os.path.join(bench, d))],
                        'role': spec.get('agent_system', ''), 'prompt': level['prompt'].format(path=name, **level['fmt']),
                        'tool': level.get('tool_desc') or '', 'preload': level['hdr'](name),
                        'persist': bool(level.get('persist')), 'mounts': level['ro'], 'run_dir': run_dir, 'grader': grader})
    json.dump({'revision': REVISION, 'tasks': tasks}, open(os.path.join(store, 'index.json'), 'w', encoding='utf8'), indent=1)
    return tasks


if __name__ == '__main__':
    store, pools = sys.argv[1], sys.argv[2:] or ['practice']
    tracks = [t for p in pools for t in POOLS[p]]
    print(fetch(store, wanted(tracks)), 'files downloaded')
    if 'practice' in pools:
        supply_gene_sets(os.path.join(store, 'bench'))
    for t in index(store, pools):
        print(t['id'], t['world'], 'clean' if t['clean'] else '', t['persist'] or '', t['mounts'] or '')
