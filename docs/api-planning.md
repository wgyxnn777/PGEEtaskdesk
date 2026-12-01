# 自定义规划接口

项目预留一个本地 Python 适配入口，由使用者自行接入需要的 API 或本地处理逻辑。仓库不指定模型、提供方、请求协议或规划格式，也没有内置联网调用。日常任务、计时、日历、小结、课程与随附 skill 都可以独立使用。

## 准备本地适配文件

默认读取项目下的 `config/planning_adapter.py`。可以先复制参考文件，再实现其中的 `generate(payload)`：

```sh
cp config/planning_adapter.example.py config/planning_adapter.py
```

本地适配文件已被 Git 忽略。它会在调用接口时作为 Python 代码运行，请使用自己编写或理解并信任的代码。

最小示例可以只处理本地内容，不访问网络：

```python
def generate(payload):
    return {"received": payload}
```

`payload` 是界面本次提交的 JSON 值或文本。函数应返回字符串或可 JSON 序列化的值；具体字段、日期跨度、每天时长和输出结构均由适配器决定。联网请求的地址、认证、超时、重试和响应解析，也由适配器自行实现。

项目不会自动安装适配器的额外依赖。如果适配代码需要第三方 Python 包，请将它们安装到启动任务台时使用的 Python 环境中。

## 使用其他适配文件

也可以用环境变量指定自己已有的文件，建议使用绝对路径：

```sh
export TASKDESK_PLANNING_ADAPTER='/绝对路径/我的适配器.py'
python3 tools/start.py
```

不设置该变量时，使用默认的 `config/planning_adapter.py`。`.env.example` 只是字段参考，应用不会自动读取 `.env` 文件；需要在终端通过 `export` 设置，再启动服务。若启动器复用了已有服务，需先停止原来的服务，再用新环境启动。

项目没有固定的 API 密钥字段。需要认证时，由自己的适配器从自己选择的环境变量或其他本地配置读取；不要把真实凭据写进公开源码、前端或提交内容中。

## 在界面调用

打开接口页面，选择 JSON 或文本，填写本次要提交的内容，再手动运行。返回结果作为文本或格式化 JSON 显示，方便检查和复制。

任务台不会自动附带学习记录、历史日志、照片或课程路径，也不会把结果自动写入每日目标。需要采用其中内容时，由使用者决定如何使用。自己的适配代码能够执行的操作与普通本地 Python 程序相同；若它读取文件或调用外部服务，发送范围与行为取决于适配器的实现。

## 本地 HTTP 入口

`GET /api/planning/status` 检查是否存在本地适配文件，不导入或执行它。文件存在不代表其依赖、代码或外部 API 已通过调用验证。示例响应：

```json
{"configured": true, "adapter": "planning_adapter.py"}
```

`POST /api/planning/generate` 接受 `application/json` 或 UTF-8 `text/plain`。例如，可以提交这样的 JSON，字段仅作自定义输入示例：

```json
{
  "task": "整理本周学习重点",
  "preferences": ["保留复习时间", "每项有可检查的结果"]
}
```

适配器返回的值被包装在响应的 `result` 字段中：

```json
{
  "result": {
    "received": {
      "task": "整理本周学习重点",
      "preferences": ["保留复习时间", "每项有可检查的结果"]
    }
  }
}
```

接口限制请求体最多 24 KiB、输出最多 2 MiB。未配置文件、适配器加载或执行失败、返回值不可序列化或超出大小限制时，会返回错误。接口遵循其他本地请求相同的来源检查，不会因调用而保存学习记录。

自动化测试使用本地演示适配器，不接入真实外部服务。
