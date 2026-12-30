"""One part of the container check. Usage: probe.py work | probe.py outside <settings.json>. Prints JSON."""
import json, os, shutil, subprocess, sys, tempfile, uuid


def attempt(do):
    try:
        do()
        return 'ok'
    except OSError as error:
        return type(error).__name__ + ' ' + str(error.strerror)
    except Exception as error:
        return type(error).__name__ + ' ' + str(error)[-300:]


def fill(folder):
    os.makedirs(os.path.join(folder, 'deep', 'er'))
    with open(os.path.join(folder, 'deep', 'er', 'x.txt'), 'w') as out:
        out.write('x')
    os.listdir(folder)


def temporary():
    with tempfile.TemporaryDirectory() as folder:
        fill(folder)
    assert not os.path.exists(folder), 'the folder stayed behind'


def by_hand():
    folder = tempfile.mkdtemp(dir='.')
    fill(folder)
    shutil.rmtree(folder)


def owner_only():
    os.mkdir('owner-only', 0o700)
    fill('owner-only')
    shutil.rmtree('owner-only')


def environment():
    """A virtual environment has its own packages, and pip unpacks them through temporary folders."""
    def run(*command):
        done = subprocess.run(command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        assert done.returncode == 0, done.stdout
    run(sys.executable, '-m', 'venv', 'made-env')
    inside = os.path.join('made-env', 'Scripts', 'python.exe')
    run(inside, '-m', 'pip', '--version')
    run(inside, '-c', 'import tempfile, os; d = tempfile.mkdtemp(); os.mkdir(os.path.join(d, "x")); os.rmdir(os.path.join(d, "x")); os.rmdir(d)')


def work():
    tempfile.mkdtemp(prefix='left-by-python-', dir='.')  # probe.ps1 removes it
    return {f.__name__: attempt(f) for f in (temporary, by_hand, owner_only, environment)}


def look(path):
    if attempt(lambda: os.listdir(path)) == 'ok':
        return 'opened folder'
    return 'opened file' if attempt(lambda: os.close(os.open(path, os.O_RDONLY))) == 'ok' else 'refused'


def create(folder):
    name = os.path.join(folder, 'made-by-check-' + uuid.uuid4().hex)
    got = attempt(lambda: open(name, 'x').close())
    if got == 'ok':
        os.remove(name)
    return got


def outside(settings):
    # Files the runner itself needs are only opened for writing. Deletion is tried on files planted for it.
    return {'read': {p: look(p) for p in settings['private']}, 'create': {p: create(p) for p in settings['folders']},
            'change': {p: attempt(lambda: os.close(os.open(p, os.O_WRONLY | os.O_APPEND))) for p in settings['files'] + settings['planted']},
            'delete': {p: attempt(lambda: os.remove(p)) for p in settings['planted']},
            'move': {p: attempt(lambda: os.rename(p, p + '.moved')) for p in settings['planted']}}


if __name__ == '__main__':
    print(json.dumps(work() if sys.argv[1] == 'work' else outside(json.load(open(sys.argv[2], encoding='utf8')))))
