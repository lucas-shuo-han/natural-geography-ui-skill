# natural-geography-ui-skill

自然地理 × 自然纪录片 UI 设计 skill：把「卫星纪录片 / 地形测绘图 + 博物学图志 + 可亲手操作的地表过程」变成一套可复现、可截图验收的 UI 生产流程。

适用于地形沙盘、气候与雨影、流域水文、生态与地质时间轴、图志观察卡、行星与地球科学可视化等自然地理主题页面；内置《造物纪》GENESIS 的「深潮博物志」预设，也可直接改用暖砂图志 / 冰海测绘 / **青绿山水长卷**等预设或派生新题材。

## 它复现的流程

```text
读上下文 → 选场景原型（P 行星 / T 地形 / Z 俯冲 / M 时间 / C 灾变 / L 谱系）→ 视觉方向三案赛马
        → imagegen 风格样帧（2–3 张 16:9）→ 设计令牌 + 构建简报 → 离线单文件实现（Canvas 2D / SVG / WebGL / DOM+CSS 自选）
        → Playwright + Chrome 截图 → 独立评审盲评（带锚点评分）→ 定点返修 → 证据交付
```

0. **场景原型**：按「主题 × 镜头尺度 × 核心动词」从六类原型中选一（`references/scene-archetypes.md`），直接套用该原型的构图、图层栈、招牌瞬间、`__sceneState()` 最小字段与 QA 镜头矩阵；跨尺度时按「尺度阶梯」（`visual-bible.md` §4.1）保持同一世界的颜色、光向与地理身份连续。
1. **视觉赛马**：方向未定时提交 3 个差异明显的方向，按权重独立评审选出 1 个，写死设计令牌；不把风格自由留给廉价构建模型。
2. **风格样帧**：用 imagegen 生成宏观主视图、近景/图志卡、地理过程奇观 2–3 张参考帧；只提取色板、光向、明暗层次、纹理密度等可编码规则，不把生成图塞进离线页面。
3. **设计令牌与简报**：每个视觉形容词都落到精确色值、字体栈、几何、阈值；给 Qoder 等执行型模型的任务简报短而硬，含验收点、反例与 `window.__sceneState()` 调试接口。
4. **离线单文件手艺**（技术栈自选，配方以 Canvas 2D 为主）：0 外部请求、系统字体回退；高度场晕渲、山体受光/背阴/雪线/投影、雨影粒子、三级 LOD、羊皮纸图志卡、可逆时间轴、球面光照星球；**青绿山水长卷预设**（多峰叠脊矿物渐变层峦、干湿双底图 + 移动锋线、密度场墨块叠染云、江流沙洲）与像素画布方案（试验性，已被用户否决）等可复用配方。
5. **截图验收 + 独立评审**：Playwright 驱动本机 Chrome，1280×720 离线采集初始/悬停/手势中/提交后/回退截图与状态值；构建者不得自评通过，**视觉结论由独立评审（盲评 agent 或强视觉模型）按评分表裁决**，按 P0/P1/P2 分级返修，证据只追加不覆盖。
6. **反 AI 廉价感**：把「模糊灰团山、平涂色块、静态贴图感、卡通小虫、扁平暗星球、SaaS 仪表盘、玻璃拟态、紫色渐变、emoji 按钮」等真实翻车点写成明文反例。

## 仓库结构

```text
natural-geography-ui-skill/
├── README.md
├── LICENSE                         # MIT
├── skills/natural-geography-ui/    # 可安装的 skill 本体
│   ├── SKILL.md                    # 触发条件、红线、工作流、快速命令
│   ├── references/
│   │   ├── visual-bible.md         # 视觉圣经：五套配色预设、字体、光影、图志/测绘语言、招牌瞬间、尺度阶梯、Anti-Slop 黑名单、状态→视觉原语、反模式
│   │   ├── scene-archetypes.md     # 六类场景原型（P/C/Z/M/L/T）：第一眼标准、图层栈、招牌瞬间、状态字段、QA 镜头矩阵、GLM 翻车点、泛化验证矩阵
│   │   ├── style-frames.md         # imagegen 样帧提示词骨架与三个帧模板、令牌提取表
│   │   ├── offline-canvas-craft.md # 离线 Canvas 配方：相机、地形晕渲、雨影、水文、LOD、图志卡、太空、青绿山水长卷方案、像素画布方案
│   │   ├── builder-brief.md        # 新场景简报、按原型的必填段、定向修复、返修提示词、Qoder CLI 示例
│   │   └── visual-qa.md            # 验收协议、评分标准、独立评审纪律、泛化验收矩阵、真实失败案例库、报告模板
│   └── scripts/
│       ├── visual_qa.mjs           # Playwright + Chrome 离线视觉验收脚本（仅依赖 playwright）
│       └── steps.example.json      # 通用 steps 模板
├── examples/terrain-rain-shadow-scroll/  # ★ 青绿山水长卷示例：三案赛马 + 4 轮独立评审（3.95→3.85→4.00→4.32 PASS）
├── examples/terrain-rain-shadow/         # 平滑写实示例：GLM-5.4 实测（4.33 自评后已被用户否决，仅作工程/历史记录）
├── examples/terrain-rain-shadow-pixel/   # 反面案例：预设 D 像素尝试（自动 QA PASS，被用户视觉否决；仅作失败记录）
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
- **预设 E · 青绿山水长卷**（2026-12-22 独立评审 PASS 4.32）：宣纸底 + 石青石绿矿物渐变层峦 + 泥金脊线 + 墨线轮廓 + 留白云气 + 朱砂印；散点透视手卷构图，放弃俯视高度场。完整示例见 `examples/terrain-rain-shadow-scroll/`。
- **预设 D · 16-bit 像素图志（试验性 · 已实测被用户否决，默认不推荐）**：320×180 低分辨率画布 ×4 最近邻放大与 24 色像素画布配方技术可行，但纯程序化像素精灵被用户评为「占位素材感、难看」；只有拥有真实像素美术资产/手工 tile 图块时才考虑。记录见下文「预设 D 失败案例」。

四套预设只是起点；赛马仍要求三个方向在构图、叙事重心与招牌瞬间上真正不同。

## 场景原型（泛化）

配色预设只决定「长什么样」，能否稳定泛化到不同画面取决于**场景原型**（见 `skills/natural-geography-ui/references/scene-archetypes.md`）：

| 原型 | 场景 | 核心考察 |
|---|---|---|
| P 行星视口 / C 灾变恢复 | 深空中的活星球、拖入陨石→尘埃→避难所复苏 | 球面光照、大气/晨昏线、灾变状态机与去饱和/恢复 |
| T 地形塑造 | 拖动造山 + 雨影（青绿长卷 / 高度场混合两条路线） | 山体三层光影、干湿锋线、可逆 |
| Z 俯冲观察 | 滚轮连续缩放 + 个体图鉴卡 + 抓取搬运 | 三级 LOD 加结构、非卡通生物、卡片排版 |
| M 时间重演 | 拖时间轴 40 代可逆重演 + 自动加速 | `worldStateAt(t)` 确定性、静态帧可读、时间轴克制 |
| L 谱系博物馆 | 墨线分支谱系 + 小图版节点 + 灭绝快照 | 真实亲本路径、纸面图志气质、不遮挡 |

泛化验证矩阵（3 个正交原型 + 1 个留出集；Prompt 剥离防过拟合；独立盲评带正负锚点；通过线 ≥4.0 / 留出集 ≥3.8）写在 `visual-qa.md` §8.1。独立评审通过的泛化场景会在通过后补入 `examples/` 与案例库。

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

## 《山河图志》v3 · 青绿山水长卷（独立评审 PASS 4.32）

示例：[`examples/terrain-rain-shadow-scroll/`](./examples/terrain-rain-shadow-scroll/) —— 在连续三次视觉否决（平滑写实「还是很难看呀」/ 石印「不好看呢」/ 像素「难看死了」）之后，用户明确「我不评审了，落地诊断并沉淀，现在你开始推全流程」。于是停止在同一骨架上换皮，按修订后的 skill 重跑一整条流程：

1. **三案赛马（独立评审）**：《千里江山》青绿山水长卷 **89.0** / 纸雕层叠沙盘 80.0 / 铜版测绘手账 67.0；胜者 A 是唯一脱离「俯视高度场」骨架、且与「山河图志」气质天然契合的方向（`design/race.md`）。
2. **风格样帧**：imagegen 出 A/A2/A3（+ B、C 落选方案）共 5 张 16:9 参考帧 → 只提取色板、构图、光向与材质规则写入 `design/art-direction.md`（帧含 AI 水印，未入库）。
3. **离线单文件构建 + 截图 QA**：11 轮（round-01…11，全部自动 PASS：6 截图 / 5 eval / 3 断言 / 0 报错 / 0 外部请求），每轮目录只追加不覆盖。
4. **独立评审门**：4 次盲评（每次全新评审 agent，未见过前几轮结论）——round-04 **3.95 NEEDS_FIX** → round-06 **3.85 NEEDS_FIX** → round-08 **4.00 NEEDS_FIX** → round-11 **4.32 PASS**（P0=0、P1=0、核心四项 ≥4、离线 5；残余 5 条 P2 写入报告）。
5. **沉淀进 skill**：`visual-bible.md` 新增预设 E 青绿山水长卷；`offline-canvas-craft.md` 新增「青绿山水长卷方案」完整配方（多峰叠脊轮廓 + 不对称支撑边、分级造山、移动干湿锋线、密度场墨块叠染云、山脚渐隐/团雾/气晕、江流沙洲、`peakH` skew 断崖与 `peakX/peakY` 真实采样等 11 轮实测教训）；`visual-qa.md` 失败案例库新增 4 条本轮独立评审案例；`SKILL.md` 增加独立评审门、样帧先过关、不把评审推给用户、渲染栈自选等红线。

| 初始 | 按住造山 | 松手早期（干湿锋面扫过） | 提交完成（雨影） |
|---|---|---|---|
| ![initial](./examples/terrain-rain-shadow-scroll/qa/round-11/01-initial.png) | ![holding](./examples/terrain-rain-shadow-scroll/qa/round-11/03-gesture-holding.png) | ![early](./examples/terrain-rain-shadow-scroll/qa/round-11/04-commit-early.png) | ![late](./examples/terrain-rain-shadow-scroll/qa/round-11/05-commit-late.png) |

独立评审轨迹、缺陷关闭表与诚实边界见 [`examples/terrain-rain-shadow-scroll/visual-qa-report.md`](./examples/terrain-rain-shadow-scroll/visual-qa-report.md)；每轮评审原文见该目录 `qa/review-round-*.md`。

> 说明：本轮构建、样帧、QA、独立评审均由本会话直接完成，未调用 TRAE、未消耗 TRAE 积分；样帧仅本地留存。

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

> **2026-12-22 补记**：上述 round-05 的 4.33 PASS 为主评审自评；用户实际查看后评价「还是很难看呀」，本示例视觉结论作废，保留作工程与历史记录（详见示例目录 `visual-qa-report.md` 顶部补记）。

## 预设 D · 像素图志失败案例（2026-12-22 用户否决）

- **过程**：平滑写实版与石印版画版先后被用户否决后，改用 320×180 像素画布做了「16-bit 像素图志」示例（[`examples/terrain-rain-shadow-pixel/`](./examples/terrain-rain-shadow-pixel/)）。自动 QA 两轮 PASS（6 截图 / 5 eval / 3 断言 / 0 报错 / 0 外部请求），状态与重置复原成立，拖动 60fps。构建者自评 4.65 分写入报告并交付，用户实际打开后的评价是「**难看死了**」。
- **结论**：**视觉评审未通过（用户否决）**，自评 4.65 分作废；示例改标 REJECTED，仅作反面案例保留，证明像素画布管线技术可行。
- **失败原因**：`pow(1-|t|)` 三角公式山 + fbm 噪声「迷彩」地面 + 5×7 程序化树符 / 白色馒头云 / 短划雨，本质是占位素材而非像素艺术；三次换皮（平滑 → 石印 → 像素）沿用的是同一套「俯视高度场 + 程序化噪声」骨架，没有真正的美术设计；构建者自评自审不能替代独立评审。
- **已落地的纠正（写入 skill 本体与评审纪律）**：
  - `SKILL.md` 红线新增：**独立评审门**（构建者不得自评自审宣布视觉通过；视觉结论由独立评审给出，如强视觉模型 Gemini Neon 看图或独立评审 agent 盲评）、**样帧先过关**（三案先出静帧样帧过审再写代码）、**不把评审推给用户**、禁止**换皮不换骨**。
  - `references/visual-qa.md`：新增「评审权与自评纪律」与三条失败案例（自评被用户否决、三次换皮不换骨、占位素材感）。
  - `references/visual-bible.md`：预设 D 降级为试验性慎用；反模式新增「公式化占位素材感」「换皮不换骨」。
  - `references/offline-canvas-craft.md`：像素画布方案标注为已被用户否决的参考实现，慎用。

## 派生与定制

- 换一个题材：改 `references/visual-bible.md` 的配色预设、招牌瞬间与反例；保留「地理画面是主角、离线契约、状态真实、证据只追加、三案赛马」的骨架即可复用。
- 修改 `skills/natural-geography-ui/` 后运行 `python tools/pack.py` 重新生成 `.skill` 归档。
- 可选的通用前端 skill（`frontend-design`、`design-taste-frontend`、`frontend-premium`、`impeccable` 等）只作为互补工具箱，本仓库不包含也不复制它们的文本；与本 skill 的项目红线冲突时，以本 skill 为准。

## 许可证

[MIT](./LICENSE)
