# 示例 · 山河图志（16-bit 像素图志）· 反面案例

> **2026-12-22 用户否决**：用户实际打开后的评价为「难看死了」——公式化三角山、fbm 噪声迷彩地面、花椰菜树与占位素材感精灵均不达标。自动 QA 通过、构建者自评 4.65 分均不代表视觉过关；本示例只作为失败案例保留，供 `references/visual-qa.md` 案例库引用，不再作为推荐预设或「通过」示例。

预设 D「像素图志」的离线单文件试验实现：320×180 内部缓冲 ×4 最近邻放大到 1280×720。按住地表向上拖动造山，四座山峰按拖拽距离**从无雪小岩丘逐级长成主雪峰**；松手后西坡出现像素云与斜雨丝、东坡 Bayer 抖动成片变砖红（雨影），`#reset` 精确复原。

- 技术事实：自动 QA 两轮（pixel-01 / pixel-02）均为 PASS（0 报错 / 0 外部请求 / 3 断言），状态实测与重置复原成立；问题纯在美术质量。
- 失败原因：[`visual-qa-report.md`](./visual-qa-report.md) 与仓库 README「预设 D」一节。

- 直接打开 [`scene/index.html`](./scene/index.html)（离线单文件，0 外部请求，1280×720 视口最佳）。
- 终审评分、两轮轨迹与缺陷闭环：[`visual-qa-report.md`](./visual-qa-report.md)
- 构建与自审记录：[`scene/report.md`](./scene/report.md)
- 美术方向与完整配方（色板、逐像素地形、逐级山峰算法）：[`design/art-direction.md`](./design/art-direction.md)
- 自动验收步骤：[`steps.json`](./steps.json)；逐轮报告：[`qa/`](./qa/)（pixel-02 含完整截图，pixel-01 仅报告）

| 初始 | 按住造山（小山→大山） | 提交后雨影 |
|---|---|---|
| ![initial](./qa/pixel-02/01-initial.png) | ![holding](./qa/pixel-02/03-gesture-holding.png) | ![commit-late](./qa/pixel-02/05-commit-late.png) |

| 悬停点状圈 | 提交早期（settling） | 重置复原 |
|---|---|---|
| ![hover](./qa/pixel-02/02-hover.png) | ![commit-early](./qa/pixel-02/04-commit-early.png) | ![reverted](./qa/pixel-02/06-reverted.png) |

## 目录

```text
terrain-rain-shadow-pixel/
├── README.md
├── visual-qa-report.md          # 终审：评分、缺陷闭环、诚实边界
├── steps.json                   # 24 步 Playwright 验收步骤（与平滑版同一套）
├── scene/
│   ├── index.html               # 像素版离线场景（32 KB，单文件）
│   └── report.md                # 构建、自审与性能探针记录
├── design/
│   └── art-direction.md         # 预设 D：色板、画布契约、地形/山峰/云雨/UI 配方
└── qa/
    ├── pixel-01/                # 初版：自动 PASS（报告与状态值；截图未入库）
    └── pixel-02/                # 终版：自动 PASS，视觉 4.65 PASS（含截图）
```

## 复跑验收

需要 Node.js 18+ 与 `playwright`（使用本机 Chrome，`channel: "chrome"`；如 node_modules 不在当前目录可设 `PLAYWRIGHT_MODULE` 指向它）：

```bash
node ../../skills/natural-geography-ui/scripts/visual_qa.mjs \
  --url ./scene/index.html --steps ./steps.json --out ./qa/rerun-01
```

注意 `--out` 目录必须不存在或为空（证据只追加不覆盖）。

## 与平滑版的差异

- 交互、状态机、`window.__sceneState()` 契约与 `steps.json` 断言完全一致；只替换渲染管线与 UI 皮肤（`scene/index.html` 与 `examples/terrain-rain-shadow/scene/index.html` 状态数值相同）。
- 招牌瞬间从「高度场山麓 + 矢量切面雪峰」换成「预渲染像素雪峰精灵 + 逐级放大梯度 + 底部揭示弹出」；雨影从色带混色换成干地多档像素 + Bayer 过渡 + 沙纹短划。
