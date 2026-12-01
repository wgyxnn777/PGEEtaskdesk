#!/bin/zsh
set -eu
PROJECT="${0:A:h:h}"
PYTHON="${TASKDESK_PYTHON:-python3}"
cd "$PROJECT"
if ! command -v "$PYTHON" >/dev/null 2>&1; then
  print '未找到 Python 3.9 或更新版本；请安装后重试。'
  read '?按回车关闭'
  exit 1
fi
exec "$PYTHON" "$PROJECT/tools/start.py" "$@"
