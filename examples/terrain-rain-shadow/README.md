# 示例 · 山河图志（地形塑造 · 雨影）

> **2026-12-22 补记**：本示例（平滑写实版）的 4.33 PASS 为主评审自评，用户实际查看后评价「还是很难看呀」，视觉结论作废；自动 QA、状态机与工程记录仍有参考价值。保留作历史版本，最新版本见仓库 README 末尾。

用 `natural-geography-ui` skill 驱动 Qoder CLI `GLM-5.4` 产出的离线单文件地形沙盘示例：按住地表向上拖动造山，松手后西坡出现积云与雨丝、东坡进入雨影变干，`#reset` 精确复原。

- 直接打开 [`scene/index.html`](./scene/index.html)（离线单文件，0 外部请求，1280×720 视口最佳）。
- 终审评分、五轮轨迹与缺陷闭环：[`visual-qa-report.md`](./visual-qa-report.md)
- 构建器与返修记录：[`scene/report.md`](./scene/report.md)
- 赛马/令牌/简报：[`design/`](./design/)
- 自动验收步骤：[`steps.json`](./steps.json)；逐轮报告：[`qa/`](./qa/)（round-01 与 round-05 含完整截图）

| 初始 | 按住造山 | 提交后雨影 |
|---|---|---|
| ![initial](./qa/round-05/01-initial.png) | ![holding](./qa/round-05/03-gesture-holding.png) | ![commit-late](./qa/round-05/05-commit-late.png) |

## 目录

```text
terrain-rain-shadow/
├── README.md
├── visual-qa-report.md          # 终审：评分轨迹、缺陷闭环、诚实边界
├── steps.json                   # 24 步 Playwright 验收步骤
├── scene/
│   ├── index.html               # 最终离线场景（GLM-5.4，经 4 轮 Edit-only 返修）
│   └── report.md                # 构建 + 4 轮返修记录
├── design/
│   ├── art-direction.md         # 三案赛马（A 深潮博物志 90 / B 暖砂 78 / C 冰海 76）
│   ├── style-tokens.md          # 设计令牌
│   ├── task.md                  # 构建简报
│   └── style-frames-prompts.md  # imagegen 风格样帧提示词（样帧图含工具水印，未入库）
└── qa/
    ├── round-01/                # 初版：自动 PASS，视觉 3.38 NEEDS_FIX（含截图）
    ├── round-02…04/             # 中间轮：文字报告与状态值（截图未入库）
    └── round-05/                # 终版：自动 PASS，视觉 4.33 PASS（含截图）
```

## 复跑验收

需要 Node.js 18+ 与 `playwright`（使用本机 Chrome，`channel: "chrome"`；如 node_modules 不在当前目录可设 `PLAYWRIGHT_MODULE` 指向它）：

```bash
node ../../skills/natural-geography-ui/scripts/visual_qa.mjs \
  --url ./scene/index.html --steps ./steps.json --out ./qa/rerun-01
```

注意 `--out` 目录必须不存在或为空（证据只追加不覆盖）。
