# 配置与数据恢复

所有命令都从项目根目录执行。Python 服务只使用标准库，最低需要 Python 3.9。

## 环境变量

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `TASKDESK_PORT` | `8899` | 本机服务端口 |
| `TASKDESK_DATA_DIR` | 项目下的 `data/` | 主记录与服务锁所在目录 |
| `TASKDESK_BACKUPS` | 项目下的 `backups/` | 自动、手动和恢复前副本所在目录 |
| `TASKDESK_MATERIALS` | `config/layout.json` 指定的资料目录 | 本地教材与课程根目录 |
| `TASKDESK_PYTHON` | 当前 Python 解释器 | 启动器使用的 Python 路径 |
| `TASKDESK_PLANNING_ADAPTER` | 项目下的 `config/planning_adapter.py` | 可选自定义接口适配文件 |

自定义目录建议使用绝对路径。初始化、启动和恢复时应使用同一组数据目录变量。

自定义接口可使用默认适配文件路径，无需设置环境变量。使用其他适配文件时，请参考 [自定义接口说明](api-planning.md)，在启动服务前通过 `export` 设置。`.env.example` 只作参考，不会被自动读取。

例如，给一个独立实例使用其他端口与数据目录：

```sh
TASKDESK_DATA_DIR=/tmp/taskdesk-demo/data TASKDESK_BACKUPS=/tmp/taskdesk-demo/backups python3 tools/init_data.py
TASKDESK_DATA_DIR=/tmp/taskdesk-demo/data TASKDESK_BACKUPS=/tmp/taskdesk-demo/backups TASKDESK_PORT=18999 python3 tools/start.py
```

临时目录适合演示与开发，长期记录请保存到稳定的本地目录。

## 配置课程目录

默认资料根目录是项目下的 `materials/`，不会随 Git 提交。也可以直接指定已有目录：

```sh
TASKDESK_MATERIALS='/绝对路径/我的学习资料' python3 tools/start.py
```

`config/layout.json` 中的 `courses` 定义课程分组，`dir` 是相对于资料根目录的路径。例如：

```json
{
  "id": "ds",
  "name": "数据结构",
  "dir": "408教材与课程/课程/数据结构"
}
```

按此配置，可将视频放在 `materials/408教材与课程/课程/数据结构/章节名/`。服务会递归扫描非空的 `.mp4`、`.m4v`、`.mov` 和 `.webm` 文件；标记为下载中的文件不会作为可播放视频。文件格式被索引不代表浏览器一定支持其内部编码。

新增文件后，在课程页面点击“刷新目录”。课程路径参与播放进度的标识，移动或重命名文件前应先导出备份。仓库只提供目录与播放功能，请自行准备有权使用的材料。

## 首次初始化与日常保存

```sh
python3 tools/init_data.py
```

初始化创建空白主记录与 `.initialized` 标记。已有主记录或初始化标记、数据目录包含其他文件、备份目录包含 JSON 备份，或该目录正被服务占用时，都会拒绝新建。日常使用只需启动服务。发现缺失或损坏的主记录时，服务会停止启动，避免把异常状态当成一次全新安装。

记录通过本地服务保存到 `data/taskdesk_data.json`，浏览器草稿用于保留尚未成功保存的修改。保存失败时，先使用界面提示导出未保存内容，再排查磁盘空间、目录权限或版本冲突。

## 备份

“数据与备份”页面可导出 JSON、创建手动备份，并选择恢复已有备份。恢复前先暂停计时器，查看备份日期及条目数。恢复更早的备份会回到当时的学习进度。

自动备份和主记录默认在同一台电脑。请另存一份到自己的异盘或云盘，应用本身不执行云同步。

### 每日照片库

自己添加的照片保存在当前浏览器的 IndexedDB，与主 JSON 分开，学习记录的导出、自动备份和恢复不会包含这些照片。打开首页“照片库”，使用“导出图库”另存一份照片备份，再用“导入图库”恢复。

IndexedDB 按浏览器及网页来源保存。切换浏览器、浏览器配置文件、`localhost` / `127.0.0.1` 或端口，会使用不同的存储空间；清理站点数据也会影响照片库。迁移前请单独导出图库。

## 恢复记录

主记录无法读取时，先停止服务。若由当前启动器新建服务，在对应终端按 `Ctrl+C`。如果启动器提示复用了运行中的服务，应回到最初启动该服务的终端停止它；关闭网页不会停止服务。

选定一个已知有效的 JSON 备份，运行：

```sh
python3 tools/recover.py 'backups/daily/需要恢复的日期.json'
```

路径需替换成实际备份文件。使用自定义目录时，为恢复命令传入与启动时相同的 `TASKDESK_DATA_DIR` 和 `TASKDESK_BACKUPS`。

恢复工具验证格式并获取独占锁，保留原主文件到 `backups/recovery-original/` 后原子替换，恢复后的计时器保持暂停。如果提示服务仍在运行，先停止对应服务再重试。

## 原生模式

原生窗口要求 macOS 14 或更新版本，使用 Cocoa、WebKit 和 Swift，需要 Xcode Command Line Tools：

```sh
bash tools/build_native.sh
python3 tools/start.py --native
```

构建生成 `app/考研任务台Native.app`。该文件属于构建产物，源码仓库不包含预编译应用。浏览器模式无需 Swift；Linux 上的系统打开文件、原生窗口及悬浮计时器等 macOS 功能不可用。
