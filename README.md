# 详细布线 05 · 最短的路，代价最低吗？

**Detailed Routing 05 · Congestion-aware A*** · [任务 #73](https://github.com/yongfu-li/eda-learning/issues/73) · 中文 / English

**[在线课程 · 中文](https://fanqinzeng.github.io/eda-detail-routing-lesson-05/?lang=zh) · [English](https://fanqinzeng.github.io/eda-detail-routing-lesson-05/?lang=en) · [互动影片](https://fanqinzeng.github.io/eda-detail-routing-lesson-05/?lang=zh#film) · [Python 实验室](https://fanqinzeng.github.io/eda-detail-routing-lesson-05/python/?lang=zh)**

![课程首页](docs/qa/top.png)

从“两步与四步”开始，把第一条 M1 边的容量从 1 改成 2。再试唯一出口和封墙，比较 Lee、Dijkstra 与 A* 的搜索范围。

## 在本地打开课程

需要 Python 3。macOS 双击「打开课程.command」，Windows 双击「Start-Windows.cmd」。本地预览只监听回环地址，保持终端窗口打开。也可以从本目录运行以下命令。

```sh
python3 scripts/serve.py --port 8373
```

打开 [中文](http://127.0.0.1:8373/?lang=zh) 或 [English](http://127.0.0.1:8373/?lang=en)。网页、Python 运行时和影片均可离线访问。整站以 site/ 为根，使用 HTTP 才能加载模块和 Worker。静态托管也只需发布这个子目录。

## 直接操作影片

打开 [网页播放器](https://fanqinzeng.github.io/eda-detail-routing-lesson-05/?lang=zh#film)，不必先切到实验区。点击起点右侧的轨道切换占用，点击节点切换障碍，拖动 S 或 T 重新选路。可用左右步进按钮检查队列。原片会暂停。拖动时播放器下方即时显示变化和原因，松手后用当前配音讲解新结果。连续操作只播最后一次。点“重听”可再听一遍，关闭语音仍可读文字。按“继续原片”回到原例的暂停位置。若想保留改动进行进一步分析，点“转到完整实验”。放大操作请使用“互动全屏”。

![操作后的数值变化、语音讲解和下一步提示](docs/qa/commentary.png)

Drag or tap a highlighted object. The explanation updates while you drag. On release, the selected voice explains the new result. Replay or mute this feedback below the picture. Use **Resume film** to continue the original explanation or **Open full lab** to transfer edits. Downloaded MP4 files contain the narrated film and subtitles. The interactive layer runs in the website.

## 教学路线

1. 首页切换一个条件，先预测哪处数字会变。
2. 运行主实验，单步、回退、查看表格和同步对照。用 Python 复算当前输入可直接传入改过的参数。
3. 观看 4:29 的任一配音版。11 章、33 个语义单元、两道可选暂停题。播放中可接手案例，实验后可返回原处。
4. 五道自测逐题解释。阅读区有原始数据、练习和完整的独立 Python 解法。

![同步对照](docs/qa/compare.png)

[中文影片](site/media/lesson.zh.mp4) · [English film](site/media/lesson.en.mp4) · [中文讲稿](site/downloads/transcript.zh.md) · [Transcript](site/downloads/transcript.en.md)

## Reproduction

Run the local server above and select English. The model, diagrams, video and local Python runtime are bundled. To verify the numerical examples, use Node.js 20+ and Python 3. Media builds use Python 3.12 and requirements-media.txt. Narration is already bundled. Optional voice regeneration requires macOS Tingting and Samantha. Browser smoke tests use Playwright and accept an explicit --browser path.

```sh
node --test tests/*.test.mjs
python3 tests/crosscheck.py
node scripts/export-data.mjs
python3 scripts/render.py zh
python3 scripts/render.py en
python3 scripts/materials.py
python3 scripts/verify-media.py
# Optional on macOS after changing narration in site/assets/explain.mjs
python3 scripts/build-commentary.py
python3 scripts/check-browser.py --url http://127.0.0.1:8373/
python3 scripts/check-in-film.py --url http://127.0.0.1:8373/
python3 scripts/check-commentary.py --url http://127.0.0.1:8373/
```

[Design](docs/course-design.md) · [Verification](PROGRESS.md) · [Credits and dependencies](THIRD_PARTY_NOTICES.md) · [Code license](LICENSE) · [Teaching content](LICENSE-CONTENT.md)
