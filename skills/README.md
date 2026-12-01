# 月度学习复盘 Skill

[monthly-study-review](monthly-study-review/SKILL.md) 将用户提供的学习截图、时长、章节题目和计划记录整理为中文月度复盘。它按用户所选科目分析投入、独立掌握和计划偏差，形成有验收标准的下月安排；支持资料不完整时的阶段复盘、滚动更新与跨月比较。

这是提示词与工作规则，可安装到支持 `SKILL.md` 的 agent，不依赖本项目的规划 API，也不需要配置 API 密钥。技能不预设考试类型、科目组合、成绩目标或个人日期。

## 文件说明

| 文件 | 用途 |
| --- | --- |
| `monthly-study-review/SKILL.md` | 适用范围、证据分析与复盘流程 |
| `monthly-study-review/agents/openai.yaml` | 支持该格式的 agent 使用的界面元信息 |
| `monthly-study-review/references/data-rules.md` | 时间统计、去重、缺失值和跨月比较口径 |
| `monthly-study-review/references/report-template.md` | 报告结构、保存命名与滚动修订规范 |
| `monthly-study-review/assets/study-profile.yaml` | 空白个人配置模板 |

## 安装和使用

将整个 `monthly-study-review/` 文件夹复制到 agent 支持的技能目录。例如，Codex 通常使用 `~/.codex/skills/`。已有同名技能时先保留原版本，再按需合并。安装后遵循对应 agent 的技能加载方式；在支持显式调用的环境中，可使用 `$monthly-study-review` 并提供本次学习记录与复盘月份。

## 个人配置与隐私

`assets/study-profile.yaml` 是公共空白模板。需要持久保存时，复制到仓库外的个人目录，或本仓库已忽略的 `data/` 目录，再填入目标日期、成绩、院校、科目和时间限制。不要修改公共模板来填写真实个人情况，也不要提交截图、学习记录或个人复盘报告。

技能及其随附参考文件采用项目根目录的 [MIT License](../LICENSE)。
