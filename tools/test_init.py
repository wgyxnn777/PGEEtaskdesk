"""Initialization must never erase or silently recreate user records."""
import fcntl
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import init_data


class InitializationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.data = self.root / 'data'
        self.backups = self.root / 'backups'

    def initialize(self):
        return init_data.initialize(self.data, self.backups)

    def test_new_store_is_valid_and_empty(self):
        master = self.initialize()
        contents = json.loads(master.read_text())
        init_data.server.validate_data(contents)
        self.assertEqual(contents['logs'], {})
        self.assertEqual(contents['journal'], {})
        self.assertTrue((self.data / '.initialized').is_file())

    def test_second_initialization_preserves_bytes(self):
        master = self.initialize()
        original = master.read_bytes()
        with self.assertRaises(RuntimeError):
            self.initialize()
        self.assertEqual(master.read_bytes(), original)

    def test_lost_master_requires_recovery(self):
        master = self.initialize()
        master.unlink()
        with self.assertRaises(RuntimeError):
            self.initialize()
        self.assertFalse(master.exists())

    def test_existing_backup_blocks_empty_initialization(self):
        self.backups.mkdir()
        (self.backups / 'known-good.json').write_text('{}')
        with self.assertRaises(RuntimeError):
            self.initialize()
        self.assertFalse((self.data / 'taskdesk_data.json').exists())

    def test_active_server_lock_blocks_initialization(self):
        self.data.mkdir()
        with (self.data / 'server.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            with self.assertRaises(RuntimeError):
                self.initialize()
        self.assertFalse((self.data / 'taskdesk_data.json').exists())

    def test_interrupted_install_cannot_silently_retry(self):
        with patch.object(init_data.os, 'replace', side_effect=OSError('disk full')):
            with self.assertRaises(OSError):
                self.initialize()
        self.assertEqual(list(self.data.glob('.initial-*')), [])
        with self.assertRaises(RuntimeError):
            self.initialize()


if __name__ == '__main__':
    unittest.main(verbosity=2)
