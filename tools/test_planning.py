"""Generic adapter transport tests; local fixtures only, no external APIs."""
import copy
import io
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'src'))
import planning
import server


class AdapterTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix='taskdesk-adapter-')
        self.directory = Path(self.temporary.name)
        self.adapter = self.directory / 'custom_adapter.py'
        self.environment = patch.dict(os.environ, {'TASKDESK_PLANNING_ADAPTER': str(self.adapter)}, clear=True)
        self.environment.start()
        self.addCleanup(self.environment.stop)
        self.addCleanup(self.temporary.cleanup)

    def write_adapter(self, source='def generate(payload):\n    return payload\n'):
        self.adapter.write_text(source, encoding='utf-8')

    def assert_error(self, status, function):
        with self.assertRaises(planning.PlanningError) as error:
            function()
        self.assertEqual(error.exception.status, status)
        self.assertFalse(planning._generation_lock.locked())
        return str(error.exception)

    def test_default_adapter_location(self):
        with patch.dict(os.environ, {'TASKDESK_PLANNING_ADAPTER': ''}), patch.object(planning, 'ROOT', self.directory):
            self.assertEqual(planning.status(), {'configured': False, 'adapter': ''})
            target = self.directory / 'config/planning_adapter.py'
            target.parent.mkdir()
            target.write_text('def generate(payload):\n    return {"custom": payload}\n')
            self.assertEqual(planning.status(), {'configured': True, 'adapter': 'planning_adapter.py'})
            self.assertEqual(planning.generate('free text'), {'result': {'custom': 'free text'}})

    def test_status_checks_presence_without_executing_adapter(self):
        marker = self.directory / 'executed.txt'
        self.write_adapter('from pathlib import Path\nPath(' + repr(str(marker)) + ').write_text("executed")\ndef generate(payload):\n    return payload\n')
        with patch.object(planning.importlib.util, 'spec_from_file_location', side_effect=AssertionError('Status imported adapter')):
            self.assertEqual(planning.status(), {'configured': True, 'adapter': 'custom_adapter.py'})
        self.assertFalse(marker.exists())
        self.assertNotIn(str(self.directory), json.dumps(planning.status()))

    def test_relative_adapter_path_is_relative_to_project(self):
        self.write_adapter()
        with patch.object(planning, 'ROOT', self.directory), patch.dict(os.environ, {'TASKDESK_PLANNING_ADAPTER': self.adapter.name}):
            self.assertEqual(planning.generate({'anything': True}), {'result': {'anything': True}})

    def test_missing_adapter_returns_fixed_configuration_error(self):
        self.assertEqual(planning.status(), {'configured': False, 'adapter': ''})
        message = self.assert_error(503, lambda: planning.generate(None))
        self.assertNotIn(str(self.directory), message)

    def test_arbitrary_json_payloads_pass_through_unchanged(self):
        self.write_adapter()
        values = [{'custom': {'dates': 'no format required', 'content': [1, None, True]}},
                  ['text', 12, False, None], '自由文本\n第二行', '', None, True, 12, 1.25]
        with patch.object(server, 'read_data', side_effect=AssertionError('Private store read')), \
             patch.object(server, 'write_data', side_effect=AssertionError('Private store changed')):
            for value in values:
                with self.subTest(value=value):
                    self.assertEqual(planning.generate(value), {'result': value})

    def test_arbitrary_json_output_is_wrapped_without_business_schema(self):
        self.write_adapter('def generate(payload):\n    return {"customFormat": [{"anything": [None, True, 7.5]}], "text": "随意格式"}\n')
        expected = {'customFormat': [{'anything': [None, True, 7.5]}], 'text': '随意格式'}
        self.assertEqual(planning.generate('request'), {'result': expected})

    def test_text_output_is_returned_as_a_json_string(self):
        self.write_adapter('def generate(payload):\n    return "任意规划内容，格式由适配器决定。"\n')
        self.assertEqual(planning.generate(None), {'result': '任意规划内容，格式由适配器决定。'})

    def test_execution_import_and_missing_function_errors_are_sanitized(self):
        sources = [
            'def generate(payload):\n    raise RuntimeError("secret-key /private/adapter/path")\n',
            'raise RuntimeError("secret-key /private/adapter/path")\n',
            'def generate(payload):\n    raise SystemExit("secret-key /private/adapter/path")\n',
            'def generate(payload):\n    raise KeyboardInterrupt("secret-key /private/adapter/path")\n',
            'generate = 12\n',
            'not valid Python !!\n',
        ]
        for index, source in enumerate(sources):
            self.adapter = self.directory / ('adapter_' + str(index) + '.py')
            with patch.dict(os.environ, {'TASKDESK_PLANNING_ADAPTER': str(self.adapter)}):
                self.write_adapter(source)
                message = self.assert_error(502, lambda: planning.generate({}))
                self.assertNotIn('secret-key', message)
                self.assertNotIn('/private/adapter/path', message)
                self.assertNotIn(str(self.directory), message)
        self.assertFalse(any(name.startswith('_taskdesk_planning_adapter_') for name in sys.modules))

    def test_unserializable_nonfinite_and_cyclic_output_is_rejected(self):
        sources = [
            'def generate(payload):\n    return {"bad": object()}\n',
            'def generate(payload):\n    return float("nan")\n',
            'def generate(payload):\n    return [float("inf")]\n',
            'def generate(payload):\n    value = []; value.append(value); return value\n',
            'def generate(payload):\n    return b"not JSON"\n',
        ]
        for index, source in enumerate(sources):
            self.adapter = self.directory / ('output_' + str(index) + '.py')
            with patch.dict(os.environ, {'TASKDESK_PLANNING_ADAPTER': str(self.adapter)}):
                self.write_adapter(source)
                self.assert_error(502, lambda: planning.generate(None))

    def test_output_transport_limit_is_two_mebibytes_including_envelope(self):
        self.write_adapter('def generate(payload):\n    return "x" * payload\n')
        overhead = len(json.dumps({'result': ''}).encode('utf-8'))
        maximum = planning.MAX_RESPONSE_BYTES - overhead
        self.assertEqual(len(planning.generate(maximum)['result']), maximum)
        self.assert_error(502, lambda: planning.generate(maximum + 1))
        self.assertEqual(planning.generate(1), {'result': 'x'})

    def test_single_concurrent_call_limit_and_lock_recovery(self):
        self.write_adapter()
        planning._generation_lock.acquire()
        try:
            with self.assertRaises(planning.PlanningError) as error:
                planning.generate({'arbitrary': 'payload'})
            self.assertEqual(error.exception.status, 429)
        finally:
            planning._generation_lock.release()
        self.assertEqual(planning.generate('next request'), {'result': 'next request'})


_UNSET = object()


class AdapterRouteTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix='taskdesk-adapter-http-')
        self.addCleanup(self.temporary.cleanup)
        self.adapter = Path(self.temporary.name) / 'adapter.py'
        self.adapter.write_text('def generate(payload):\n    return payload\n', encoding='utf-8')
        environment = patch.dict(os.environ, {'TASKDESK_PLANNING_ADAPTER': str(self.adapter)}, clear=True)
        environment.start()
        self.addCleanup(environment.stop)

    def request(self, payload=_UNSET, headers=None, raw=None):
        handler = object.__new__(server.Handler)
        handler.path = '/api/planning/status' if payload is _UNSET and raw is None else '/api/planning/generate'
        handler.command = 'GET' if handler.path.endswith('/status') else 'POST'
        if raw is None:
            raw = b'' if payload is _UNSET else json.dumps(payload, ensure_ascii=False).encode('utf-8')
        handler.headers = {'Host': '127.0.0.1:8899', 'Content-Type': 'application/json',
                           'Content-Length': str(len(raw)), **(headers or {})}
        handler.rfile = io.BytesIO(raw)
        handler.connection = type('Connection', (), {'settimeout': lambda self, seconds: None})()
        output = []
        handler._send_json = lambda code, data: output.append((code, copy.deepcopy(data)))
        with patch.object(server, 'read_data', side_effect=AssertionError('Private store read')), \
             patch.object(server, 'write_data', side_effect=AssertionError('Private store changed')):
            handler.do_GET() if handler.command == 'GET' else handler.do_POST()
        return output[0]

    def test_status_does_not_execute_adapter_or_read_store(self):
        with patch.object(planning.importlib.util, 'spec_from_file_location', side_effect=AssertionError('Status imported adapter')):
            self.assertEqual(self.request(), (200, {'configured': True, 'adapter': 'adapter.py'}))

    def test_arbitrary_json_http_values_do_not_read_or_write_store(self):
        for value in ({'no': 'required fields'}, ['any', 1, None], 'JSON string', None, True, 1, 2.5):
            with self.subTest(value=value):
                self.assertEqual(self.request(value), (200, {'result': value}))

    def test_utf8_plain_text_http_and_empty_text_pass_through(self):
        for text in ('不用 JSON，也不限制规划内容。\n下一行', ''):
            self.assertEqual(self.request(raw=text.encode('utf-8'), headers={'Content-Type': 'text/plain; charset=utf-8'}),
                             (200, {'result': text}))

    def test_cross_origin_calls_are_rejected(self):
        for payload in (_UNSET, {'anything': True}):
            with patch.object(planning, 'generate') as generate:
                self.assertEqual(self.request(payload, {'Origin': 'https://foreign.example'})[0], 403)
                generate.assert_not_called()

    def test_input_transport_limit_and_bad_encoding_or_json(self):
        with patch.object(planning, 'generate') as generate:
            self.assertEqual(self.request(raw=b'x' * (24 * 1024 + 1), headers={'Content-Type': 'text/plain'})[0], 413)
            self.assertEqual(self.request(raw=b'{bad')[0], 400)
            self.assertEqual(self.request(raw=b'NaN')[0], 400)
            self.assertEqual(self.request(raw=b'\xff', headers={'Content-Type': 'text/plain'})[0], 400)
            self.assertEqual(self.request(raw=b'hello', headers={'Content-Type': 'application/octet-stream'})[0], 400)
            self.assertEqual(self.request(raw=b'')[0], 400)
            self.assertEqual(self.request(raw=b'[' * 10000 + b']' * 10000)[0], 400)
            generate.assert_not_called()
        text = 'x' * (24 * 1024)
        self.assertEqual(self.request(raw=text.encode(), headers={'Content-Type': 'text/plain'}), (200, {'result': text}))

    def test_adapter_error_response_is_sanitized(self):
        self.adapter.write_text('def generate(payload):\n    raise RuntimeError("secret-key /private/adapter/path")\n')
        code, body = self.request({'anything': True})
        self.assertEqual(code, 502)
        self.assertEqual(set(body), {'error'})
        self.assertNotIn('secret-key', body['error'])
        self.assertNotIn('/private/adapter/path', body['error'])
        self.assertNotIn(str(self.adapter), body['error'])


if __name__ == '__main__':
    unittest.main(verbosity=2)
