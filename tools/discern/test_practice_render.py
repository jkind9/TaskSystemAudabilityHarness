"""Exercise the preparation commands with an invented catalog and renderer."""
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, call, patch

import coding_grade


class RenderTest(unittest.TestCase):
    def setUp(self):
        self.load = Mock(return_value=SimpleNamespace(static_assets={}))
        self.process = Mock()
        modules = {
            'slop_code.entrypoints.commands.common': SimpleNamespace(load_problem_config_or_exit=self.load),
            'slop_code.entrypoints.commands.render_prompts': SimpleNamespace(_process_problem=self.process),
            'slop_code.entrypoints.config.loader': SimpleNamespace(resolve_environment=lambda path: 'env'),
        }
        self.enterContext(patch.dict(sys.modules, modules))
        self.read = self.enterContext(patch.object(Path, 'read_text', return_value='template'))
        self.pins = self.enterContext(patch.object(coding_grade, 'check_pins'))

    def assert_rendered(self, names):
        self.pins.assert_called_once_with()
        self.assertEqual(self.load.call_args_list, [call(coding_grade.CATALOG / name, name) for name in names])
        self.assertEqual(self.process.call_args_list, [
            call(self.load.return_value, 'template', 'env', Path('out') / name / 'prompts') for name in names])

    def test_full_catalog(self):
        coding_grade.main(['render', 'out'])
        self.assert_rendered(coding_grade.PROBLEMS)

    def test_practice_pair(self):
        coding_grade.main(['render-practice', 'out'])
        self.assert_rendered(['file_backup', 'etl_pipeline'])

    def test_invalid_selection(self):
        for args in [['render-other', 'out'], ['render-practice', 'out', 'other'], ['render-practice']]:
            with self.subTest(args=args), self.assertRaises(SystemExit):
                coding_grade.main(args)
            self.pins.assert_not_called()
            self.read.assert_not_called()
            self.load.assert_not_called()
            self.process.assert_not_called()


if __name__ == '__main__':
    unittest.main()
