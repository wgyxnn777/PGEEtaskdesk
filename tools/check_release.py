#!/usr/bin/env python3
"""Check the actual Git publication set for private files and machine paths."""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PRIVATE_DIRS = {'data', 'backups', 'materials', 'practice', 'node_modules', '__pycache__', '.git', '.venv'}
PRIVATE_PARTS = {'.DS_Store', '.env', '.initialized', 'server.lock', 'verification', 'history'}


def candidates():
    result = subprocess.run(['git', '-C', str(ROOT), 'rev-parse', '--show-toplevel'],
                            capture_output=True, text=True)
    if result.returncode == 0 and Path(result.stdout.strip()).resolve() == ROOT:
        # Tracked files are checked even if a later .gitignore would hide them.
        result = subprocess.run(['git', '-C', str(ROOT), 'ls-files', '-z', '--cached',
                                 '--others', '--exclude-standard'], capture_output=True, check=True)
        return [ROOT / name.decode('utf-8') for name in result.stdout.split(b'\0') if name]
    return [p for p in ROOT.rglob('*') if p.is_file()
            and not any(part in PRIVATE_DIRS or part.endswith('.app') for part in p.relative_to(ROOT).parts)
            and 'verification' not in p.relative_to(ROOT).parts]


def main():
    failures = []
    files = candidates()
    home_path = re.compile(r'/(?:Users|home)/[A-Za-z0-9_.-]+/')
    secret = re.compile(r'(?:sk-[A-Za-z0-9_-]{24,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----)')
    for file in files:
        rel = file.relative_to(ROOT)
        if (rel.parts[0] in PRIVATE_DIRS or any(part in PRIVATE_PARTS or part.endswith('.app') for part in rel.parts)
                or file.suffix in {'.pyc', '.log', '.mp4', '.m4v', '.mov', '.pdf', '.xmind', '.zip'}):
            failures.append(f'{rel}: private data or generated artifact')
        if file.is_symlink():
            failures.append(f'{rel}: symlinks require manual review')
            continue
        try:
            body = file.read_text(encoding='utf-8')
        except (UnicodeDecodeError, OSError):
            continue
        if home_path.search(body):
            failures.append(f'{rel}: hard-coded user home path')
        if secret.search(body):
            failures.append(f'{rel}: credential-like content (value suppressed)')
    if failures:
        print('\n'.join(failures), file=sys.stderr)
        return 1
    print(f'Release check passed: {len(files)} public files; no private paths or blocked artifacts.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
