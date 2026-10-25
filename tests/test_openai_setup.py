import importlib.util
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('setup', Path(__file__).resolve().parents[1] / 'scripts/setup-openai.py')
setup = importlib.util.module_from_spec(spec)
spec.loader.exec_module(setup)

class SetupTests(unittest.TestCase):
    def test_permissions_update_and_preservation(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / '.env.local'
            path.write_text('OTHER=value\nOPENAI_API_KEY=old\n')
            setup.save_key(path, 'sk-test-only-placeholder-123456')
            self.assertEqual(path.stat().st_mode & 0o777, 0o600)
            self.assertIn('OTHER=value', path.read_text())
            self.assertEqual(path.read_text().count('OPENAI_API_KEY='), 1)
            self.assertNotIn('=old', path.read_text())
    def test_invalid_input_does_not_overwrite_existing_file(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / '.env.local'
            path.write_text('OTHER=value\n')
            with self.assertRaises(ValueError):
                setup.save_key(path, 'invalid\nINJECTED=yes')
            self.assertEqual(path.read_text(), 'OTHER=value\n')
    def test_rejects_symlink(self):
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / 'target'
            target.write_text('untouched')
            path = Path(folder) / '.env.local'
            path.symlink_to(target)
            with self.assertRaises(ValueError):
                setup.save_key(path, 'sk-test-only-placeholder-123456')
            self.assertEqual(target.read_text(), 'untouched')

if __name__ == '__main__':
    unittest.main()
