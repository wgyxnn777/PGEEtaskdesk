# 发布到 GitHub

发布对象是整理后的 **`PGEEtaskdesk` 目录本身**。不要在它外层的个人工作目录执行 `git add .`，外层可能包含真实记录、备份和历史资料。

## 准备独立仓库

在终端进入 `PGEEtaskdesk` 后，确认当前目录包含本项目的 `README.md`、`app/`、`src/` 与 `.gitignore`。如果目录中还没有独立 `.git/`，先初始化：

```sh
git init -b main
```

检查仓库根目录确实指向当前发布目录：

```sh
git rev-parse --show-toplevel
git status --short
```

不应把外层桌面目录或用户主目录当作仓库根目录。

## 验证与提交

发布前按 [README](../README.md) 运行相关测试；首页截图应来自演示数据。确认许可证、第三方署名和快速启动命令与当前代码一致。

```sh
git add .
python3 tools/check_release.py
git diff --cached --stat
git diff --cached --name-only
```

`check_release.py` 检查实际公开文件集合，包括已跟踪文件中的私有目录、机器路径与疑似凭据。待提交列表应只有源码、通用配置、文档、测试和许可文件，不含 `data/`、`backups/`、`materials/`、日志、个人截图、真实 API 密钥或 `.app`。`.env.example` 只包含适配路径的注释示例，可以发布；自己的 `config/planning_adapter.py`、实际环境配置与凭据不能提交。发现不应提交的文件时，先用 `git rm --cached -- 文件路径` 取消暂存并检查忽略规则，修正后再次运行检查。

确认内容后提交：

```sh
git commit -m "Initial open source release"
```

## 连接 GitHub

在自己的 GitHub 账号下创建一个名为 `PGEEtaskdesk` 的空仓库，选择公开可见；不要在远端另外生成 README、许可证或 `.gitignore`。使用 GitHub 给出的实际仓库地址替换下方占位地址：

```sh
git remote add origin https://github.com/OWNER/PGEEtaskdesk.git
git push -u origin main
```

`OWNER` 是仓库所属账号或组织，不是实际用户名。如果已经存在 `origin`，先用 `git remote -v` 核对地址，再决定是否修改。

推送完成后，在 GitHub 检查 README 图片、许可证、源码目录和 Actions 结果，并从一个新目录重新克隆，验证首次初始化与启动流程。

后续修改只在这个独立开源仓库中提交。个人版的新功能应先去除私有记录、路径和计划，再移入公开版本。
