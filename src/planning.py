"""Run an optional, trusted local planning adapter without touching study data."""
import importlib.util
import json
import os
import sys
import threading
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAX_REQUEST_BYTES = 24 * 1024
MAX_RESPONSE_BYTES = 2 * 1024 * 1024
_generation_lock = threading.Lock()


class PlanningError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status
        self.message = message


def _adapter_path():
    configured = os.environ.get('TASKDESK_PLANNING_ADAPTER', '').strip()
    path = Path(configured).expanduser() if configured else ROOT / 'config/planning_adapter.py'
    return path if path.is_absolute() else ROOT / path


def status():
    """File presence only; inspecting configuration never executes user code."""
    try:
        path = _adapter_path()
        configured = path.is_file()
        return {'configured': configured, 'adapter': path.name if configured else ''}
    except (OSError, ValueError, RuntimeError):
        return {'configured': False, 'adapter': ''}


def _json_result(result):
    """Bound the transport and return plain JSON values, not adapter objects."""
    chunks = []
    size = 0
    too_large = False
    try:
        encoder = json.JSONEncoder(ensure_ascii=False, allow_nan=False)
        for text in encoder.iterencode({'result': result}):
            chunk = text.encode('utf-8')
            size += len(chunk)
            if size > MAX_RESPONSE_BYTES:
                too_large = True
                break
            chunks.append(chunk)
        if not too_large:
            return json.loads(b''.join(chunks))
    except BaseException:
        raise PlanningError(502, '适配器结果无法转换为有效 JSON，请检查本机适配器。') from None
    raise PlanningError(502, '适配器结果超过 2 MiB，请缩小输出后重试。')


def generate(payload):
    try:
        path = _adapter_path()
        exists = path.is_file()
    except (OSError, ValueError, RuntimeError):
        exists = False
    if not exists:
        raise PlanningError(503, '尚未配置本机规划适配器，请创建适配器文件或设置 TASKDESK_PLANNING_ADAPTER。')
    if not _generation_lock.acquire(blocking=False):
        raise PlanningError(429, '已有适配器请求正在执行，请等它完成后再试。')
    module_name = '_taskdesk_planning_adapter_' + uuid.uuid4().hex
    try:
        try:
            spec = importlib.util.spec_from_file_location(module_name, path)
            if spec is None or spec.loader is None:
                raise ValueError('Adapter must be a Python module')
            module = importlib.util.module_from_spec(spec)
            sys.modules[module_name] = module
            spec.loader.exec_module(module)
            function = getattr(module, 'generate', None)
            if not callable(function):
                raise ValueError('Adapter must define generate(payload)')
            result = function(payload)
        except BaseException:
            raise PlanningError(502, '本机规划适配器执行失败，请检查适配器配置和实现。') from None
        return _json_result(result)
    finally:
        sys.modules.pop(module_name, None)
        _generation_lock.release()
