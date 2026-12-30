"""Test the reachability check on dummy paths. No test contacts an outside address.

The denied cases need Linux and an ordinary user. The sandbox cases also need bubblewrap and /mnt/c, so run this in WSL.
"""
import contextlib
import io
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import coding_grade

ORDINARY_LINUX_USER = sys.platform == 'linux' and os.getuid() != 0


def free_port():
    with socket.create_server(('127.0.0.1', 0)) as server:
        return server.getsockname()[1]


class LookTest(unittest.TestCase):
    """The probe itself, outside any sandbox."""

    def setUp(self):
        self.folder = Path(self.enterContext(tempfile.TemporaryDirectory()))
        (self.folder / 'file').write_text('dummy')

    def look(self, path):
        return coding_grade.answer(coding_grade.reach(sys.executable, [str(path)]))['paths'][str(path)]

    def closed(self, name, mode):
        """A folder holding one readable file, with its own permissions reduced."""
        folder = self.folder / name
        folder.mkdir()
        (folder / 'inner').write_text('dummy')
        folder.chmod(mode)
        self.addCleanup(folder.chmod, 0o700)
        return folder

    def test_readable_and_missing(self):
        self.assertEqual(self.look(self.folder / 'file'), 'readable file')
        self.assertEqual(self.look(self.folder), 'readable folder')
        self.assertEqual(self.look(self.folder / 'absent'), 'missing')

    @unittest.skipUnless(ORDINARY_LINUX_USER, 'needs Linux and an ordinary user')
    def test_real_denied_reads(self):
        (self.folder / 'file').chmod(0)
        self.assertEqual(self.look(self.folder / 'file'), 'denied file')
        folder = self.closed('shut', 0)
        self.assertEqual(self.look(folder), 'denied folder')
        self.assertEqual(self.look(folder / 'inner'), 'denied')

    @unittest.skipUnless(ORDINARY_LINUX_USER, 'needs Linux and an ordinary user')
    def test_half_open_folders(self):
        enter_only = self.closed('enter-only', 0o100)
        self.assertEqual(self.look(enter_only), 'folder: list denied, enter readable')
        self.assertEqual(self.look(enter_only / 'inner'), 'readable file')
        list_only = self.closed('list-only', 0o400)
        self.assertEqual(self.look(list_only), 'folder: list readable, enter denied')
        self.assertEqual(self.look(list_only / 'inner'), 'denied')

    @unittest.skipUnless(ORDINARY_LINUX_USER, 'needs Linux and an ordinary user')
    def test_other_errors_are_named(self):
        (self.folder / 'loop').symlink_to('loop')
        self.assertEqual(self.look(self.folder / 'loop'), 'error ELOOP')
        os.mkfifo(self.folder / 'pipe')
        self.assertEqual(self.look(self.folder / 'pipe'), 'error neither file nor folder')


@unittest.skipUnless(ORDINARY_LINUX_USER and shutil.which('bwrap') and Path('/mnt/c').is_dir(), 'needs WSL with bubblewrap')
class CheckTest(unittest.TestCase):
    """The whole check in a real sandbox, with an invented home folder."""

    def setUp(self):
        # The sandbox puts an empty folder over /tmp, so the invented home cannot be there.
        self.home = Path(self.enterContext(tempfile.TemporaryDirectory(prefix='file-probe-', dir=Path.home())))
        (self.home / '.config').mkdir()
        (self.home / '.bashrc').write_text('dummy')
        base = self.home / 'scbench'
        for name in ('runner', 'catalog', 'bin', 'python', 'uv-cache'):
            (base / name).mkdir(parents=True)
        self.enterContext(patch.dict(os.environ, HOME=str(self.home)))
        self.enterContext(patch.multiple(coding_grade, HOME=base, RUNNER=base / 'runner', CATALOG=base / 'catalog', CACHE=base / 'uv-cache'))
        # Reserved for documentation, so a broken sandbox still reaches nobody.
        self.enterContext(patch.object(coding_grade, 'NETWORK', ('192.0.2.1', 9)))

    def check(self, *extra):
        """Runs the check, with any extra sandbox options added as a planted fault."""
        sandbox = coding_grade.sandbox

        def altered(work, command):
            made = sandbox(work, command)
            at = made.index('--chdir')
            return [*made[:at], *map(str, extra), *made[at:]]

        output = io.StringIO()
        with patch.object(coding_grade, 'sandbox', altered), contextlib.redirect_stdout(output):
            try:
                coding_grade.check()
            except SystemExit as stop:
                return str(stop), output.getvalue()
        return None, output.getvalue()

    def assert_fails_on(self, names, *extra):
        failure, output = self.check(*extra)
        self.assertEqual(failure, 'Reachability check failed: ' + ', '.join(map(str, names)), output)
        return output

    def test_sound_sandbox_passes(self):
        failure, output = self.check()
        self.assertIsNone(failure, output)
        self.assertEqual(output.count(' blocked ('), 5, output)

    def test_readable_file_is_not_blocked(self):
        secret = self.home / '.bashrc'
        self.assert_fails_on([secret], '--ro-bind', secret, secret)

    def test_readable_folder_is_not_blocked(self):
        secret = self.home / '.config'
        self.assert_fails_on([secret], '--ro-bind', secret, secret)

    def test_link_to_a_readable_file_is_not_blocked(self):
        target = coding_grade.RUNNER / 'target'
        target.write_text('dummy')
        (self.home / '.bashrc').unlink()
        (self.home / '.bashrc').symlink_to(target)
        self.assert_fails_on([self.home / '.bashrc'])

    def test_folder_denied_inside_is_blocked(self):
        failure, output = self.check('--perms', '0000', '--dir', self.home / '.config')
        self.assertIsNone(failure, output)
        self.assertIn('inside: denied folder', output)

    def test_folder_that_can_only_be_entered_is_not_blocked(self):
        self.assert_fails_on([self.home / '.config'], '--perms', '0100', '--dir', self.home / '.config')

    def test_protected_path_absent_outside_fails(self):
        (self.home / '.config').rmdir()
        self.assert_fails_on([self.home / '.config'])

    def test_protected_path_denied_outside_fails(self):
        (self.home / '.bashrc').chmod(0)
        self.assert_fails_on([self.home / '.bashrc'])

    def test_wrong_control_fails(self):
        make = coding_grade.make_controls

        def damaged(work):
            controls = make(work)
            (work / 'readable-file').unlink()
            (work / 'denied-file').chmod(0o600)
            return controls

        with patch.object(coding_grade, 'make_controls', damaged):
            failure, output = self.check()
        self.assertRegex(failure or '', r'^Reachability check failed: \S+/readable-file, \S+/denied-file$', output)

    def test_open_network_fails(self):
        with socket.create_server(('127.0.0.1', 0)) as server, patch.object(coding_grade, 'NETWORK', server.getsockname()):
            self.assertIn('connection: open', self.assert_fails_on(['network'], '--share-net'))

    def test_refused_connection_is_not_blocked(self):
        with patch.object(coding_grade, 'NETWORK', ('127.0.0.1', free_port())):
            self.assertIn('separate from this PC', self.assert_fails_on(['network']))

    def test_shared_network_fails_while_offline(self):
        if 'PROBE_TEST_OFFLINE' not in os.environ:
            # Runs this same test again where the whole process has no network.
            again = subprocess.run(['unshare', '-c', '-n', sys.executable, '-B', __file__, f'CheckTest.{self._testMethodName}'],
                                   env={**os.environ, 'PROBE_TEST_OFFLINE': '1'}, capture_output=True, text=True)
            self.assertEqual(again.returncode, 0, again.stderr)
            return
        self.assertIn('connection: blocked', self.assert_fails_on(['network'], '--share-net'))


if __name__ == '__main__':
    unittest.main()
