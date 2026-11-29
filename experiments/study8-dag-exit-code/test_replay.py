import unittest

from replay import add_alias, changed_results


class AliasReplayTests(unittest.TestCase):
    def test_source_shape_and_replay_drift(self):
        with self.assertRaises(ValueError):
            add_alias('different source')
        source = 'SOURCES = ("stdout", "stderr", "exit code")\nif node.name == "exit code":'
        self.assertEqual(add_alias(source).count('"exit_code"'), 2)
        original = {'case': 'failed'}
        changed = {'valid': True, 'tests': {'case': 'passed'}}
        with self.assertRaisesRegex(ValueError, 'unchanged replay'):
            changed_results(original, changed, 'unchanged')
        self.assertEqual(changed_results(original, changed, 'alias'), {'case': ['failed', 'passed']})
        with self.assertRaisesRegex(ValueError, 'collection'):
            changed_results(original, {'valid': True, 'tests': {}}, 'alias')
