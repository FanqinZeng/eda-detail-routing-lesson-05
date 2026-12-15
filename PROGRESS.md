# 课程交付记录

[课程主页](https://fanqinzeng.github.io/eda-detail-routing-lesson-05/) · [GitHub Pages 部署记录](https://github.com/FanqinZeng/eda-detail-routing-lesson-05/actions/workflows/pages.yml)

## 2026-12-15 · 片内动态讲解

播放器对比手势开始时和当前的求解结果。拖动时更新文字，松手后从本地音轨选取匹配的完整语句。数值与提示由当前模型决定。语音沿用 Tingting 和 Samantha，不需要在线语音服务。继续原片会停止操作讲解。

[讲解规则](site/assets/explain.mjs) · [音频生成](scripts/build-commentary.py) · [浏览器语音检查](docs/qa/commentary.json)

## 本地验收

2026-12-12 · 详细布线 05 · 最短的路，代价最低吗？

- 课程、实验、双语成片、阅读材料、独立程序和浏览器 Python 已完成。
- 固定教材提交与范围见 [设计说明](docs/course-design.md)。沿用 [eda-lesson-studio v2.1.0](skills/eda-lesson-studio/SKILL.md) 的制作与验收方法，[校验清单](docs/skill.sha256) 保留原版本。独立制作的主题与实验见 site/assets。
- [浏览器记录](docs/qa/browser.json) 与 [成片记录](docs/qa/media.json)。本课 200 组独立数值对照。真实无头 Edge，宽度 320、390、768、1024 和 1440，使用临时浏览器配置。未进行实体手机触屏测试或全片人工听审。
- 两个配音版本单片 4:29。使用 macOS 离线语音。脚本、旁白和时间表位于 video/。[片内交互测试](docs/qa/in-film.json) 覆盖全部 33 个语义单元、播放中接手、切换语言、恢复播放、互动全屏和模拟触屏。
- 仅作课程小规模模型验证，未进行真实工艺签核。
