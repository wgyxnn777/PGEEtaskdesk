# 参与贡献

欢迎修复问题、改进学习流程、完善文档或补充平台兼容性。较大的界面或数据格式变更，可以先开 Issue 描述具体使用场景与预期结果。

## 本地开发

需要 Python 3.9 或更新版本；浏览器测试还需要 Node.js 20 或更新版本、npm 与 Playwright Chromium。首次运行和测试命令见 [README](README.md)。

前端在 `app/`，本地服务和课程扫描在 `src/`。服务端没有第三方 Python 运行依赖。请保持浏览器模式可用，原生接口应有明确的可用范围。

开发时可以使用独立数据目录，避免改动日常记录：

```sh
TASKDESK_DATA_DIR=/tmp/taskdesk-dev/data TASKDESK_BACKUPS=/tmp/taskdesk-dev/backups python3 tools/init_data.py
TASKDESK_DATA_DIR=/tmp/taskdesk-dev/data TASKDESK_BACKUPS=/tmp/taskdesk-dev/backups TASKDESK_PORT=18999 python3 tools/start.py
```

## 提交改动

- 描述触发条件、原来的表现和修改后的行为，附上适用的平台与验证结果。
- 涉及持久化、初始化或恢复的改动，要验证已有数据不会被静默清空；测试只使用临时目录和人工构造的数据。
- 涉及界面的改动，用演示数据提供截图，并检查深浅主题及主要交互。
- 不提交个人记录、备份、日志、课程视频、教材、真实照片、凭据或生成的 `.app`。
- 引入第三方资源时，同时提供来源与适用的许可证，并更新第三方说明。
- 自定义接口测试使用本地演示适配器，不调用真实外部服务；不要提交个人适配文件或任何凭据。

提交前运行与变更相关的 Python 或浏览器测试，并在 Pull Request 中写明结果。小幅文档修正不必运行完整浏览器测试。
