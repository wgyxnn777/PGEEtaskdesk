# PGEEtaskdesk · 考研任务台

一个在本机运行的学习任务台，把每日目标、专注计时、学习小结和本地课程放在同一个界面。网页由 Python 本地服务提供，学习记录保存在自己的电脑上。

![考研任务台浅色首页，使用演示数据](docs/images/home.png)

- 每日任务与目标、学习日历、按日小结。
- 番茄钟、正计时、科目时长统计与历史补记。
- 自动扫描本地课程视频，保存播放进度，区分观看与独立练习。
- JSON 导出、自动备份、手动备份与恢复。
- 自定义 API 入口：用本地 Python 适配器接入自己的服务，手动提交 JSON 或文本并查看结果。
- 深浅主题；macOS 可选原生窗口和悬浮计时器。

## 快速运行

完整体验面向 **macOS**，需要 **Python 3.9 或更新版本**。Python 服务只使用标准库，无需安装 pip 依赖。Linux 可使用浏览器模式，但尚未完整验收；Windows 暂不支持，因为存储锁依赖 `fcntl`。

下载或克隆项目后，在项目目录运行：

```sh
python3 tools/init_data.py
python3 tools/start.py
```

第一条命令只用于首次创建空白数据；已有主记录、初始化标记、其他数据文件或 JSON 备份时会拒绝新建。第二条命令启动服务并打开浏览器，默认地址为 `http://127.0.0.1:8899`；在终端按 `Ctrl+C` 停止本次启动的服务。若端口已被另一个项目使用，可指定其他端口：

```sh
TASKDESK_PORT=18999 python3 tools/start.py
```

只启动服务、不打开浏览器：

```sh
python3 tools/start.py --no-browser
```

macOS 也可以通过 `tools/考研任务台.command` 启动。首次使用仍需先初始化数据。启动时应保留整个项目目录结构。

## 本地课程与原生窗口

仓库不包含教材、视频或个人学习记录。将自己有权使用的课程放入本地资料目录，配置方式见 [配置说明](docs/configuration.md)。没有课程文件时，任务、计时、日历和小结仍可使用。

macOS 14 或更新版本安装 Xcode Command Line Tools 后，可构建原生外壳：

```sh
bash tools/build_native.sh
python3 tools/start.py --native
```

原生 `.app` 由本机生成，不随源码分发；悬浮计时器需要原生模式。

## 自定义 API 与月度复盘 skill

项目只预留 `generate(payload)` 本地 Python 适配入口。使用者自行选择 API、认证方式和数据格式，在界面手动提交 JSON 或文本并查看结果。默认适配文件是 `config/planning_adapter.py`，可通过 `TASKDESK_PLANNING_ADAPTER` 指定其他文件；配置方式见 [自定义接口说明](docs/api-planning.md)。

![浅色自定义接口，使用本地演示适配器与演示输入](docs/images/api-planning.png)

默认不调用外部服务，也不会自动发送学习记录或把返回结果写入每日目标。任务、计时、日历和课程不需要配置这个接口。

仓库另附泛化的 `monthly-study-review` 月度学习复盘 skill，可供支持 skill 的 agent 使用；它不依赖本项目的 API 接口。用法见 [skill 说明](skills/README.md)。


## 数据保存在什么地方

默认主记录是 `data/taskdesk_data.json`，自动与手动备份位于 `backups/`。这些目录、日志、课程资料和构建产物均被 Git 忽略。界面里的“数据与备份”可导出记录、创建备份与恢复历史版本。

自己添加的每日照片另存于当前浏览器的 IndexedDB，不包含在主 JSON 或学习记录备份中。请在“照片库”中单独“导出图库”；更换浏览器、地址或端口时，也可通过“导入图库”迁移。

服务只监听本机地址，不提供账号或云同步。请定期将导出的备份保存到另一块磁盘或自己的云盘；同一台电脑上的自动备份不能替代异地副本。主记录损坏或意外丢失时，按 [恢复说明](docs/configuration.md#恢复记录) 处理，不要用空 JSON 覆盖它。

## 开发与验证

Python 存储、初始化、恢复与接口测试：

```sh
python3 -m unittest discover -s tools -p 'test_*.py'
```

浏览器测试需要 Node.js 20 或更新版本与 Playwright：

```sh
npm ci
npx playwright install chromium
npm test
```

测试使用临时目录、演示数据和本地演示适配器，不调用真实外部服务。CI 在 Linux 检查 Python 与浏览器行为，在 macOS 检查原生构建。目录结构：`app/` 是网页与静态资源，`src/` 是 Python 服务和 Swift 外壳，`config/` 是目录配置，`tools/` 是启动、构建、恢复与测试工具。

欢迎提交改进，参见 [贡献说明](CONTRIBUTING.md)。发布步骤见 [GitHub 发布说明](docs/releasing.md)，安全问题见 [SECURITY.md](SECURITY.md)。

项目使用 [MIT 许可证](LICENSE)。第三方素材的署名与许可另见 [第三方说明](THIRD_PARTY_NOTICES.md)。
