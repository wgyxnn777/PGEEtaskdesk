"use strict";

// A generic local extension point. No provider or plan schema is assumed.
(() => {
  const field = id => document.getElementById(id);
  let configured = false, busy = false, resultText = null;
  let controller = null, version = 0;

  function message(text, error = false) {
    field('planningStatus').textContent = text;
    field('planningStatus').classList.toggle('planning-error', error);
  }

  function buttons() {
    field('planningGenerate').disabled = !configured || busy;
    field('planningRefresh').disabled = busy;
    field('planningCopy').hidden = resultText === null;
    field('planningCopy').disabled = resultText === null || busy;
    field('planningGenerate').textContent = busy ? '正在等待适配器返回…' : '调用自定义适配器';
  }

  function clearResult() {
    resultText = null;
    field('planningResult').textContent = '';
    field('planningPreview').hidden = true;
    buttons();
  }

  async function refreshStatus() {
    message('正在检查适配器…');
    try {
      const response = await fetch('/api/planning/status', {cache: 'no-store'});
      if (!response.ok) throw new Error('无法读取适配器状态，请检查本机服务。');
      const status = await response.json();
      configured = status.configured === true;
      message(configured
        ? `已找到自定义适配器 ${status.adapter}。调用方式与超时由适配器实现。`
        : '尚未配置自定义适配器。请参考 docs/api-planning.md 自行接入，再刷新状态。');
    } catch (error) {
      configured = false;
      message(error.message || '适配器状态读取失败。', true);
    }
    buttons();
  }

  async function generate() {
    if (!configured || busy) return;
    let payload = field('planningPayload').value;
    const jsonMode = field('planningFormat').value === 'json';
    if (jsonMode) {
      try { payload = JSON.parse(payload); }
      catch { message('JSON 格式无效；也可以选择文本类型发送原文。', true); return; }
    }
    const body = jsonMode ? JSON.stringify(payload) : payload;
    if (new TextEncoder().encode(body).length > 24 * 1024) {
      message('请求内容超过本地接口的 24 KiB 传输上限，请缩短后重试。', true);
      return;
    }
    clearResult();
    const requestVersion = ++version;
    const activeController = new AbortController();
    controller = activeController;
    busy = true;
    buttons();
    message('正在等待适配器返回；不会自动写入每日目标或小结。');
    try {
      const response = await fetch('/api/planning/generate', {
        method: 'POST', headers: {'Content-Type': jsonMode ? 'application/json' : 'text/plain; charset=utf-8'},
        body, signal: activeController.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || '适配器调用失败，请检查自己的接入实现。');
      if (requestVersion !== version) return;
      if (!Object.prototype.hasOwnProperty.call(result, 'result')) throw new Error('本地接口响应无效。');
      resultText = typeof result.result === 'string' ? result.result : JSON.stringify(result.result, null, 2);
      field('planningResult').textContent = resultText;
      field('planningPreview').hidden = false;
      message('已收到返回内容；未写入学习记录。可以复制后自行使用。');
    } catch (error) {
      if (requestVersion === version) message(error.name === 'AbortError' ? '已停止等待。' : error.message || '适配器调用失败。', true);
    } finally {
      busy = false;
      controller = null;
      buttons();
    }
  }

  function initialize() {
    if (!field('planningGenerate')) return;
    field('planningGenerate').addEventListener('click', generate);
    field('planningRefresh').addEventListener('click', refreshStatus);
    field('planningCopy').addEventListener('click', async () => {
      if (resultText === null) return;
      try {
        await navigator.clipboard.writeText(resultText);
        message('返回内容已复制，学习记录未作修改。');
      } catch { message('无法访问剪贴板，请直接选择返回内容复制。', true); }
    });
    for (const name of ['planningPayload', 'planningFormat']) field(name).addEventListener('input', () => {
      ++version;
      if (controller) controller.abort();
      clearResult();
      message('输入已改变，请重新调用适配器。');
    });
    refreshStatus();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
})();
