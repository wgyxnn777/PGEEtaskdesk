#!/bin/sh
set -eu
PROJECT=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
if [ "$(uname -s)" != Darwin ]; then
  printf '%s\n' '原生窗口仅支持 macOS；其他系统请用 python3 tools/start.py。' >&2
  exit 1
fi
if ! command -v xcrun >/dev/null 2>&1; then
  printf '%s\n' '请先运行 xcode-select --install 安装命令行开发工具。' >&2
  exit 1
fi
APP="$PROJECT/app/考研任务台Native.app"
CACHE=$(mktemp -d "${TMPDIR:-/tmp}/taskdesk-swift.XXXXXX")
trap 'rm -rf "$CACHE"' EXIT HUP INT TERM
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp "$PROJECT/config/native/Info.plist" "$APP/Contents/Info.plist"
xcrun swiftc -module-cache-path "$CACHE" "$PROJECT/src/main.swift" \
  -o "$APP/Contents/MacOS/taskdesk_bin" -framework Cocoa -framework WebKit
codesign --force --deep --sign - "$APP"
printf '%s\n' "构建完成：$APP" '先运行 python3 tools/init_data.py 初始化，再运行 python3 tools/start.py --native。'
