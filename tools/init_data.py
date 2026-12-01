#!/usr/bin/env python3
"""Create an empty local store once. Never reset an existing store."""
import fcntl
import json
import os
import sys
import tempfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'src'))
import server


def empty_data():
    return {'_v': 3, '_revision': 0, 'tasks': {}, 'logs': {}, 'vprog': {},
            'journal': {}, 'links': [], 'motivImg': '', 'motivText': '',
            'settings': {'focus': 25, 'brk': 5, 'sound': True, 'page': 'home',
                         'theme': 'dark', 'floatEnabled': True, 'timer': None}}


def initialize(data_dir=None, backup_dir=None):
    directory = Path(data_dir) if data_dir is not None else server.DIR
    backups = Path(backup_dir) if backup_dir is not None else server.BACKUP_DIR
    directory.mkdir(parents=True, exist_ok=True)
    with (directory / 'server.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise RuntimeError('服务正在使用此目录，请先停止服务。') from None
        master = directory / 'taskdesk_data.json'
        marker = directory / '.initialized'
        if master.exists() or marker.exists():
            raise RuntimeError('此目录已有记录或初始化标记；不会覆盖。缺失或损坏记录请用 recover.py 恢复。')
        unexpected = [p for p in directory.iterdir() if p.name != 'server.lock']
        if unexpected or (backups.exists() and any(backups.rglob('*.json'))):
            raise RuntimeError('发现已有文件或备份；请检查恢复，或选择全新的 TASKDESK_DATA_DIR 和 TASKDESK_BACKUPS。')
        data = empty_data()
        server.validate_data(data)
        fd, temporary = tempfile.mkstemp(prefix='.initial-', dir=directory)
        try:
            with os.fdopen(fd, 'w', encoding='utf-8') as out:
                json.dump(data, out, ensure_ascii=False, allow_nan=False, indent=2)
                out.flush()
                os.fsync(out.fileno())
            # An interrupted first install requires explicit recovery.
            with marker.open('x', encoding='utf-8') as out:
                out.write('PGEEtaskdesk initialized; recover.py if the master is lost.\n')
                out.flush()
                os.fsync(out.fileno())
            os.replace(temporary, master)
            server.sync_dir(str(directory))
        finally:
            if os.path.exists(temporary):
                os.unlink(temporary)
        return master


def main():
    try:
        print('已创建空白记录：', initialize())
    except (OSError, RuntimeError, ValueError) as error:
        print(str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
