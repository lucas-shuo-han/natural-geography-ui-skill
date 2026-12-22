# natural-geography-ui-skill

自然地理 × 自然纪录片 UI 设计 skill：把「卫星纪录片 / 地形测绘图 + 博物学图志 + 可亲手操作的地表过程」变成一套可复现、可截图验收的 UI 生产流程。

适用于地形沙盘、气候与雨影、流域水文、生态与地质时间轴、图志观察卡、行星与地球科学可视化等自然地理主题页面；内置《造物纪》GENESIS 的「深潮博物志」预设，也可直接改用暖砂图志 / 冰海测绘 / 16-bit 像素图志等预设或派生新题材。

## 它复现的流程

```text
读上下文 → 视觉方向三案赛马 → imagegen 风格样帧（2–3 张 16:9）
        → 设计令牌 + 构建简报 → 离线单文件 Canvas 实现
        → Playwright + Chrome 截图评审 → 定点返修 → 证据交付
```

1. **视觉赛马**：方向未定时提交 3 个差异明显的方向，按权重独立评审选出 1 个，写死设计令牌；不把风格自由留给廉价构建模型。
2. **风格样帧**：用 imagegen 生成宏观主视图、近景/图志卡、地理过程奇观 2–3 张参考帧；只提取色板、光向、明暗层次、纹理密度等可编码规则，不把生成图塞进离线页面。
3. **设计令牌与简报**：每个视觉形容词都落到精确色值、字体栈、几何、阈值；给 Qoder 等执行型模型的任务简报短而硬，含验收点、反例与 `window.__sceneState()` 调试接口。
4. **离线单文件 Canvas 手艺**：0 外部请求、系统字体回退、高度场晕渲、山体受光/背阴/雪线/投影、雨影粒子、三级 LOD、羊皮纸图志卡、可逆时间轴、球面光照星球；像素预设提供 320×180 低分辨率画布配方（Bayer 抖动地形、逐级放大的像素雪峰精灵、像素云雨）；覆盖喀斯特、丹霞、冰川、沙漠、火山、峡湾、三角洲等自然地理母题。
5. **截图验收循环**：Playwright 驱动本机 Chrome，1280×720 离线采集初始/悬停/手势中/提交后/回退截图与状态值；按评分表与 P0/P1/P2 分级返修，证据只追加不覆盖。
6. **反 AI 廉价感**：把「模糊灰团山、平涂色块、静态贴图感、卡通小虫、扁平暗星球、SaaS 仪表盘、玻璃拟态、紫色渐变、emoji 按钮」等真实翻车点写成明文反例。

## 仓库结构

```text
natural-geography-ui-skill/
├── README.md
├── LICENSE                         # MIT
├── skills/natural-geography-ui/    # 可安装的 skill 本体
│   ├── SKILL.md                    # 触发条件、红线、工作流、快速命令
│   ├── references/
│   │   ├── visual-bible.md         # 视觉圣经：四套配色预设（含 16-bit 像素图志）、字体、光影、图志/测绘语言、招牌瞬间、反模式
│   │   ├── style-frames.md         # imagegen 样帧提示词骨架与三个帧模板、令牌提取表
│   │   ├── offline-canvas-craft.md # 离线 Canvas 配方：相机、地形晕渲、雨影、水文、LOD、图志卡、太空、像素画布方案
│   │   ├── builder-brief.md        # 新场景简报、定向修复、返修提示词、Qoder CLI 示例
│   │   └── visual-qa.md            # 验收协议、评分标准、真实失败案例库、报告模板
│   └── scripts/
│       ├── visual_qa.mjs           # Playwright + Chrome 离线视觉验收脚本（仅依赖 playwright）
│       └── steps.example.json      # 通用 steps 模板
├── examples/terrain-rain-shadow/         # 平滑写实示例：GLM-5.4 实测（场景、赛马/令牌/简报、五轮 QA 证据）
├── examples/terrain-rain-shadow-pixel/   # 预设 D 像素示例：逐级像素雪峰 + Bayer 雨影（场景、配方、两轮 QA 证据）
├── tools/
│   └── pack.py                     # 打包为 dist/natural-geography-ui.skill（zip）
└── dist/
    └── natural-geography-ui.skill  # 可分发的安装归档
```

## 安装

### Qoder / 支持 `.skill` 归档的 Agent

1. 获取 `dist/natural-geography-ui.skill`（或运行 `python tools/pack.py` 重新生成）。
2. 在 Qoder 的扩展/Skill 安装入口选择本地 `.skill` 文件安装；也可手动把 `skills/natural-geography-ui/` 复制到项目级 `.qoder/skills/` 或用户级 `~/.qoder-cn/skills/`。
3. 新会话中调用 `/natural-geography-ui`，或在提出自然地理题材的界面/沙盘/地图/美化/截图验收任务时自动触发。

### 其它 Agent Skills 兼容工具

直接把 `skills/natural-geography-ui/` 放入对应工具的 skills 目录即可；`SKILL.md` 只依赖相对路径引用 `references/` 与 `scripts/`，不依赖特定平台。

### skills.sh

```bash
npx --yes skills@1.5.22 add 'lucas-shuo-han/natural-geography-ui-skill@natural-geography-ui' -g -a qoder-cn -y
```

## 快速开始

### 1. 准备（验收脚本）

- Node.js 18+。
- 在运行目录安装 `playwright`：`npm i -D playwright`；使用本机已安装的 Chrome（脚本默认 `channel: "chrome"`），不需要额外下载浏览器。
- 若从没有 `node_modules` 的目录运行，可设 `PLAYWRIGHT_MODULE=C:/path/to/node_modules/playwright`，或设置 `PLAYWRIGHT_BASE` 指向含 `node_modules` 的目录。

### 2. 运行视觉验收

```bash
node skills/natural-geography-ui/scripts/visual_qa.mjs \
  --url "path/to/scene/index.html" \
  --steps "your-steps.json" \
  --out "qa/round-01"
```

输出：

- `qa/round-01/01-initial.png` 等截图（按 steps 命名与编号）
- `report.json` / `report.md`：导航、步骤、eval 状态值、断言结果、控制台错误、pageerror、外部请求、截图清单
- 终端摘要：`VISUAL_QA verdict=PASS shots=7 evals=4 assertions=3 ...`

退出码：`0` 通过；`1` 页面/步骤/断言失败（仍写报告）；`2` 参数、依赖或浏览器启动错误。

> 脚本只验证浏览器健康、步骤执行、显式断言与离线约束；**画面是否达到视觉标准，必须由评审者/视觉模型逐张看截图并按 `references/visual-qa.md` 打分**。脚本不会替你判断「好不好看」。

### 3. 完整工作流

在新会话中直接提出任务，例如：

```text
用 natural-geography-ui 做一个「河流改道与三角洲」的离线单文件交互地图：
先三案赛马选方向，生成风格样帧提取令牌，再写简报并截图验收。
```

Agent 会按 `SKILL.md` 的顺序读取对应参考文件，生成 `design/art-direction.md`、实现简报、场景代码、`qa/round-*/` 证据与 `visual-qa-report.md`。

## 配色预设

- **预设 A · 深潮博物志**（默认；《造物纪》GENESIS 基准）：深青海域、湿润墨绿到干草赭黄的大陆、雪顶裸岩、羊皮纸图志卡、琥珀焦点。
- **预设 B · 暖砂图志**：羊皮纸专题地图 / 野外考察手账，等高线、比例尺、图例、朱砂焦点。
- **预设 C · 冰海测绘**：高纬冰川、峡湾、极地与海洋纪录片，冷蓝 + 冰白 + 低角度暖阳。
- **预设 D · 16-bit 像素图志**：320×180 低分辨率画布 ×4 最近邻放大，24 色限量色板、Bayer 抖动地形、逐级放大的像素雪峰、3px 墨框复古纸牌 UI；适合写实山体反复像「年糕」或方向要求强风格化时整幅切换。

四套预设只是起点；赛马仍要求三个方向在构图、叙事重心与招牌瞬间上真正不同。

## steps 文件速览

```json
{
  "steps": [
    { "type": "wait", "ms": 900 },
    { "type": "shot", "name": "initial" },
    { "type": "eval", "name": "initial-state", "script": "window.__sceneState()" },
    { "type": "drag", "from": [700, 470], "to": [700, 250], "steps": 18, "holdMs": 100, "release": false },
    { "type": "shot", "name": "gesture-holding" },
    { "type": "mouseup" },
    { "type": "wait", "ms": 1500 },
    { "type": "shot", "name": "after-rain" },
    { "type": "assert", "name": "committed", "script": "(() => { const s = window.__sceneState(); return s.committed === true && s.raised > 0; })()" }
  ]
}
```

支持 `wait` / `shot` / `move` / `click`（坐标或选择器）/ `mousedown` / `mouseup` / `drag`（可 `release:false` 保留按住态）/ `wheel` / `key` / `eval` / `assert`，详见 `skills/natural-geography-ui/references/visual-qa.md`。`script` 支持表达式、箭头函数与 IIFE。

`visual_qa.mjs` 的离线策略：本地入口默认 `offline: true`，拦截并记录所有 http(s) 外部请求与 WebSocket；输出目录非空时直接报错退出，保证每轮证据不覆盖。

## GLM-5.4 实测验证

验证场景：[`examples/terrain-rain-shadow/`](./examples/terrain-rain-shadow/) —— 让 Qoder CLI 的廉价模型 `GLM-5.4` 只凭本 skill 的简报、令牌与返修单，在隔离目录离线实现「山河图志」地形沙盘（按住上拖造山 → 西坡降雨 → 东坡雨影 → 重置复原）。

| 阶段 | 自动检查 | 视觉评审 | 说明 |
|---|---|---|---|
| 赛马 | — | A 深潮博物志 90 / B 暖砂图志 78 / C 冰海测绘 76 | 三案加权评审选 A，写死令牌后才开工 |
| round-01 | PASS | 3.38 NEEDS_FIX | 河流成断口「药丸」、山体白鸡蛋 + 白色靶环、雨影前后对比弱、云像金属气泡、标签残留 |
| round-02 | PASS | 3.80 NEEDS_FIX | 返修 1：连续样条河流、干燥基线后移、哑光积云 + 定向雨丝、树冠缩小 |
| round-03 | PASS | 3.90 NEEDS_FIX | 返修 2：取消提交后的靶环等高线、松手隐藏标签、裸岩压暗 |
| round-04 | PASS | 3.90 BLOCKED | 返修 3：高度场里继续调雪线与峰核，3 轮仍是「年糕」豆形 → 按 skill 规则判 BLOCKED 并换方案 |
| **round-05** | **PASS** | **4.33 PASS** | 返修 4：改用「暖土山麓基座 + 硬边切面雪峰叠层」；6 截图、5 次 eval、3 条断言全过，0 控制台错误 / 0 外部请求 |

最终画面（Playwright + 本机 Chrome，1280×720 离线实测）：

| 初始 | 按住造山 | 提交后雨影 |
|---|---|---|
| ![initial](./examples/terrain-rain-shadow/qa/round-05/01-initial.png) | ![holding](./examples/terrain-rain-shadow/qa/round-05/03-gesture-holding.png) | ![commit-late](./examples/terrain-rain-shadow/qa/round-05/05-commit-late.png) |

终审评分、逐轮缺陷闭环与复跑方法见 [`examples/terrain-rain-shadow/visual-qa-report.md`](./examples/terrain-rain-shadow/visual-qa-report.md)。

这次实测直接反哺了 skill 本体：

- `scripts/visual_qa.mjs`：`drag release:false` 与独立 `mouseup` 捕获按住中间态；`eval` 兼容 IIFE；离线拦截并记录全部外部请求；非空输出目录拒写，保证证据只追加。
- `references/offline-canvas-craft.md`：新增/修正「防灰团渲染配方」「雨影可见性下限」「连续河流画法」「山体与等高线的鸡蛋靶心陷阱」「俯视造山的年糕上限与混合方案」（含可直接照抄的雪峰叠层几何、色值与雪沟参数）。
- `references/visual-qa.md`：真实失败案例库新增两条地形沙盘实测记录（药丸河/靶环/金属云，以及俯视高斯山的年糕上限）。

诚实边界：仅在 Chrome 1280×720 离线环境、单次 220px 竖直拖拽路径上验证；未验证触摸、移动端、其它分辨率与帧率；imagegen 风格样帧只用于提取规则、含工具水印，未入库；「好看」是评审逐张看截图按评分表给出的主观判定，自动脚本只证明浏览器健康、步骤、断言与离线约束。

## 预设 D · 像素图志参考实现与验收

验证场景：[`examples/terrain-rain-shadow-pixel/`](./examples/terrain-rain-shadow-pixel/) —— 320×180 内部画布 ×4 最近邻放大到 1280×720 的「16-bit 像素图志」。状态机、`window.__sceneState()` 与 `steps.json` 断言沿用平滑版；按住上拖时四座山峰按拖拽距离**从无雪小岩丘逐级长成主雪峰**，松手后西坡出现像素云与斜雨丝、东坡经 Bayer 抖动过渡成片砖红雨影，`#reset` 精确复原。

| 阶段 | 自动检查 | 视觉评审 | 说明 |
|---|---|---|---|
| pixel-01 | PASS | 自审 4.5 待打磨 | 逐级放大山峰梯度成立；雨丝 120 条偏稀（P2） |
| **pixel-02** | **PASS** | **4.65 PASS** | 雨滴 170 条；6 截图、5 次 eval、3 条断言全过，0 控制台错误 / 0 外部请求 |

| 初始 | 按住造山（小山→大山） | 提交后雨影 |
|---|---|---|
| ![initial](./examples/terrain-rain-shadow-pixel/qa/pixel-02/01-initial.png) | ![holding](./examples/terrain-rain-shadow-pixel/qa/pixel-02/03-gesture-holding.png) | ![commit-late](./examples/terrain-rain-shadow-pixel/qa/pixel-02/05-commit-late.png) |

评分明细、缺陷闭环（四峰体量雷同 → 逐级放大 + 雪线/轮廓随尺寸变化；雨丝加密度）与复跑方法见 [`visual-qa-report.md`](./examples/terrain-rain-shadow-pixel/visual-qa-report.md)。性能探针（同一 Chrome 无头环境）：地形逐像素重算 4.63ms，拖动 rAF 平均 16.7ms、最大 17.1ms、无 >50ms 帧。

这次实测反哺 skill 本体：

- `references/visual-bible.md`：新增预设 D · 16-bit 像素图志色板与像素纪律；反模式新增「像素风混入抗锯齿/半透明叠色」「多峰体量雷同或首峰即最大」。
- `references/offline-canvas-craft.md`：新增「像素画布方案」（320×180 缓冲与映射、预计算噪声网格、逐像素色带与 Bayer 阈值、逐级放大的像素雪峰精灵与底部揭示弹出、像素树/河/云/雨、像素纸牌 UI、反例）。
- `references/visual-qa.md`：真实失败案例库新增像素预设两轮记录（山峰体量雷同、雨丝偏稀）。

诚实边界：像素截图审核由主评审本人逐张看图 + 2–3× 最近邻放大裁切完成，未使用 Gemini 网页版复核；仅在 Chrome 1280×720 离线环境、单次 220px 竖直拖拽路径上验证，未验证触屏、移动端、其它宽高比与低端设备帧率；UI 字体为系统字体（SimSun / 雅黑 / Consolas）而非内嵌点阵字体。此前还尝试过「石印/版画图志」方向（Gemini Neon 产出美术基线、GLM-5.4 移植，自动 QA PASS），因美术评审仍不满意而未作为示例入库。

## 派生与定制

- 换一个题材：改 `references/visual-bible.md` 的配色预设、招牌瞬间与反例；保留「地理画面是主角、离线契约、状态真实、证据只追加、三案赛马」的骨架即可复用。
- 修改 `skills/natural-geography-ui/` 后运行 `python tools/pack.py` 重新生成 `.skill` 归档。
- 可选的通用前端 skill（`frontend-design`、`design-taste-frontend`、`frontend-premium`、`impeccable` 等）只作为互补工具箱，本仓库不包含也不复制它们的文本；与本 skill 的项目红线冲突时，以本 skill 为准。

## 许可证

[MIT](./LICENSE)
