#!/usr/bin/env python3
"""Run this checkout's local server in the foreground, with identity checks."""
import argparse
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parents[1]


def port_number(value):
    try:
        value = int(value)
    except (TypeError, ValueError):
        raise argparse.ArgumentTypeError('端口必须是 1 至 65535 的整数')
    if not 1 <= value <= 65535:
        raise argparse.ArgumentTypeError('端口必须是 1 至 65535 的整数')
    return value


def health(origin, data_dir, version):
    """Return False for an unused port; reject every unverified running service."""
    port = int(origin.rsplit(':', 1)[1])
    try:
        with socket.create_connection(('127.0.0.1', port), timeout=0.5):
            pass
    except ConnectionRefusedError:
        return False
    except OSError as error:
        raise RuntimeError('无法检查本机端口：' + str(error))
    try:
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        with opener.open(origin + '/api/health', timeout=2) as response:
            data = json.load(response)
        valid = (isinstance(data, dict) and data.get('ok') is True
                 and data.get('version') == version
                 and isinstance(data.get('project'), str) and bool(data['project'])
                 and isinstance(data.get('dataDirectory'), str) and bool(data['dataDirectory'])
                 and Path(data.get('project', '')).resolve() == ROOT
                 and Path(data.get('dataDirectory', '')).resolve() == data_dir)
        if valid:
            return True
    except (OSError, ValueError, TypeError, urllib.error.URLError):
        pass
    raise RuntimeError('端口已被其他服务或另一个任务台占用；未连接，也未停止它。请用 --port 8900 指定其他端口。')


def main():
    parser = argparse.ArgumentParser(description='启动本目录的考研任务台；按 Ctrl+C 停止本次启动的服务。')
    parser.add_argument('--port', type=port_number, default=os.environ.get('TASKDESK_PORT', '8899'))
    parser.add_argument('--no-browser', action='store_true', help='只启动服务，不打开浏览器')
    parser.add_argument('--native', action='store_true', help='打开已构建的 macOS 原生窗口')
    args = parser.parse_args()
    os.environ['TASKDESK_PORT'] = str(args.port)
    sys.path.insert(0, str(ROOT / 'src'))
    import server

    python = os.environ.get('TASKDESK_PYTHON') or sys.executable
    python = shutil.which(python)
    if not python:
        parser.error('找不到 TASKDESK_PYTHON 指定的 Python 程序')
    data_dir = server.DIR
    if not server.DATA_FILE.is_file():
        parser.error('尚未初始化。请先运行 python3 tools/init_data.py，再启动；已有数据请用 tools/recover.py 恢复。')
    try:
        server.read_data()
    except (OSError, ValueError, TypeError, KeyError) as error:
        parser.error('主记录无法读取，未修改任何记录。请检查备份并使用 tools/recover.py 恢复：' + str(error))
    native = ROOT / 'app/考研任务台Native.app/Contents/MacOS/taskdesk_bin'
    if args.native and (sys.platform != 'darwin' or not native.is_file()):
        parser.error('--native 需要 macOS；请先运行 tools/build_native.sh')

    origin = 'http://127.0.0.1:' + str(args.port)
    child = None
    native_child = None
    env = {**os.environ, 'TASKDESK_PROJECT_ROOT': str(ROOT), 'TASKDESK_DATA_DIR': str(data_dir), 'TASKDESK_PYTHON': python}
    try:
        if not health(origin, data_dir, server.SERVER_VERSION):
            child = subprocess.Popen([python, str(ROOT / 'src/server.py')], cwd=ROOT, env=env)
            for attempt in range(50):
                if child.poll() is not None:
                    raise RuntimeError('服务启动失败，请查看上方错误；主记录未被初始化或清空。')
                if health(origin, data_dir, server.SERVER_VERSION):
                    break
                time.sleep(0.1)
            else:
                raise RuntimeError('服务启动超时，请检查上方错误。')
        print('考研任务台：' + origin, flush=True)
        if args.native:
            native_child = subprocess.Popen([str(native)], cwd=ROOT, env=env)
        elif not args.no_browser:
            webbrowser.open(origin)
        if child is None:
            print('已使用当前项目的运行中服务；此命令退出不会停止它。', flush=True)
            if native_child is not None:
                native_child.wait()
            return 0
        print('按 Ctrl+C 停止服务。', flush=True)
        while child.poll() is None:
            if native_child is not None and native_child.poll() is not None:
                break
            time.sleep(0.25)
        if child.returncode not in (None, 0):
            raise RuntimeError('服务意外退出，退出码：' + str(child.returncode))
        return 0
    except KeyboardInterrupt:
        print('\n正在停止本次启动的服务。', flush=True)
        return 0
    except (RuntimeError, OSError) as error:
        print(str(error), file=sys.stderr)
        return 1
    finally:
        for process in (native_child, child):
            if process is not None and process.poll() is None:
                process.terminate()
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait()


if __name__ == '__main__':
    sys.exit(main())
