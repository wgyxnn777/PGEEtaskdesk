"""Offline recovery uses synthetic snapshots, never personal data."""
import fcntl
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from init_data import empty_data
ROOT = Path(__file__).resolve().parents[1]


class RecoveryTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.directory = self.root / 'data'
        self.directory.mkdir()
        self.master = self.directory / 'taskdesk_data.json'
        self.backup = self.root / 'good.json'
        self.data = empty_data()
        self.data['logs'] = {'2026-01-01': [{'id': 1, 'min': 25, 'subj': '数学'}]}
        self.data['settings']['timer'] = {'mode': 'focus', 'running': True, 'cmdQueue': []}
        self.backup.write_text(json.dumps(self.data), encoding='utf-8')
        self.env = {**os.environ, 'TASKDESK_DATA_DIR': str(self.directory),
                    'TASKDESK_BACKUPS': str(self.root / 'backups')}

    def recover(self):
        return subprocess.run([sys.executable, str(ROOT / 'tools/recover.py'), str(self.backup)],
                              env=self.env, capture_output=True, text=True)

    def test_missing_master_restores_with_paused_timer(self):
        result = self.recover()
        self.assertEqual(result.returncode, 0, result.stderr)
        restored = json.loads(self.master.read_text())
        self.assertEqual(restored['logs'], self.data['logs'])
        self.assertFalse(restored['settings']['timer']['running'])

    def test_corrupt_original_is_preserved(self):
        self.master.write_text('{broken')
        result = self.recover()
        self.assertEqual(result.returncode, 0, result.stderr)
        preserved = list((self.root / 'backups/recovery-original').glob('*.json'))
        self.assertEqual(len(preserved), 1)
        self.assertEqual(preserved[0].read_text(), '{broken')

    def test_active_server_lock_preserves_master(self):
        self.master.write_text('existing')
        with (self.directory / 'server.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            self.assertNotEqual(self.recover().returncode, 0)
        self.assertEqual(self.master.read_text(), 'existing')

    def test_invalid_backup_never_replaces_original(self):
        self.master.write_text('existing')
        self.backup.write_text('{"logs": {}}')
        self.assertNotEqual(self.recover().returncode, 0)
        self.assertEqual(self.master.read_text(), 'existing')


if __name__ == '__main__':
    unittest.main(verbosity=2)
