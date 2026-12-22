# 视觉验收报告 · 山河图志（16-bit 像素图志）

- 结论：**PASS**
- 轮次：pixel-01 → pixel-02（此前 Python 原型迭代不计入 QA 轮次）
- 环境：Node v24.13.0 · Chrome (channel chrome, headless) · Playwright 1.58.2 · 1280×720 · offline
- 入口：`scene/index.html`
- 命令：`node ../../skills/natural-geography-ui/scripts/visual_qa.mjs --url ../glm-skill-validation/build-pixel/index.html --steps ../glm-skill-validation/steps.json --out ../glm-skill-validation/qa/pixel-02`
- 评审人：主评审（Qoder Agent）逐张看图 + 2–3× 最近邻放大裁切复核；本次未请 Gemini 复核像素截图

## 评分

| 维度 | 权重 | 得分 | 依据（截图/数值） |
|---|---:|---:|---|
| 第一眼电影感 | 20 | 4.5 | `01-initial.png`：16-bit 图志大地图气质统一，海/滩/林/河/东侧半干旱过渡一眼成图；扣 0.5 为东侧初始已有暖色抖动，戏剧性留给提交后 |
| 主体性与构图 | 15 | 5.0 | 320×180 地图铺满全屏，四角纸牌不压主体；`03-gesture-holding.png` 山群位于视觉中心，4 峰沿拖拽方向自下而上递增 |
| 光影与色彩 | 10 | 4.5 | 统一西北光向：雪峰左亮右冷蓝灰，岩面 rockL/rockM/rockD 分档；24 色限量色板；森林斑块形状略有机随机 |
| 材质与细节层次 | 15 | 4.5 | Bayer 抖动地形、树符四款 + 枯枝、河岸/河心/流动高光、云瓣渐层、雨丝、干地沙纹短划、干湿过渡带均有程序化细节 |
| 字体与 UI 层级 | 10 | 4.5 | 纸牌 3px 墨框 + 内外高光 + 硬投影；SimSun 标题 / 无衬线标签 / Consolas 数值层级清晰；字体为系统字体而非内嵌点阵字体 |
| 核心反馈可读性 | 15 | 4.5 | `03` 拖动当帧隆起 + 逐级弹出四峰；`04` 早期（rainfall 0.576 / dryness 0.449）已见西坡云雨 + 东侧褐化；`05` 后期（0.95 / 0.74）东侧成片砖红 + 沙纹，前后反差大 |
| 状态完整与可逆性 | 10 | 5.0 | `06-reverted.png` 与 `01` 完全一致；`__sceneState()` 初始/按住/早期/后期/回退五组数值与画面一致，重置归零 |
| 离线与性能 | 5 | 5.0 | 0 外部请求 / 0 console error / 0 pageerror；`renderTerrain` 4.63ms，拖动 rAF 平均 16.7ms、最大 17.1ms、无 >50ms 帧 |

加权总分：**4.65 / 5**（P0=0、P1=0；第一眼 4.5 / 构图 5.0 / 核心反馈 4.5 均 ≥4；离线与性能 5）

## 自动检查

| 轮次 | 截图数 | eval | consoleErrors | pageErrors | externalRequests | 断言 | 结论 |
|---|---:|---:|---:|---:|---:|---|---|
| pixel-01 | 6 | 5 | 0 | 0 | 0 | 3/3 | PASS |
| **pixel-02** | 6 | 5 | 0 | 0 | 0 | 3/3 | **PASS** |

## 状态实测（pixel-02）

- 初始：`{"phase":"idle","maxHeight":128,"raised":0,"committed":false,"rainfall":0,"dryness":0,"peakX":636,"peakY":300}` → `01-initial.png`
- 按住拖动：`{"phase":"sculpting","maxHeight":605,"raised":477,"committed":false,"peakX":876,"peakY":420}` → `03-gesture-holding.png`（标签 `+306 m` 位于指针旁）
- 提交早期：`{"phase":"settling","rainfall":0.576,"dryness":0.449}` → `04-commit-early.png`（云雨已现，东侧开始褐化）
- 提交后期：`{"phase":"committed","rainfall":0.95,"dryness":0.74}` → `05-commit-late.png`（东侧成片砖红雨影带）
- 回退：与初始五项完全一致 → `06-reverted.png`

## 缺陷关闭表

| 编号 | 级别 | 问题 | 证据 | 修复 | 复测轮次 | 状态 |
|---|---|---|---|---|---|---|
| R0-01 | P1 | 初版像素原型四峰体量雷同：首峰即最大（224×162），其余 160–196，看起来「山太大、全都一样大」（用户评审指出：应先小山后大山） | 原型阶段（`px-holding-hold.png` 旧版，未入库） | 重排 `PEAK_DEF`：92×52 → 136×88 → 180×126 → 248×188 逐级放大；轮廓指数 1.16→0.78、雪线偏置 +0.42→0、基座幅值 0.15→0.60 / σ 28→56 随尺寸递增 | pixel-01 | 关闭 |
| R1-01 | P2 | 提交后雨丝 120 条偏稀，全屏视图雨幕存在感偏弱 | `qa/pixel-01/04-commit-early.png`、`05-commit-late.png` | 雨滴 170 条、速度 28–50 px/s、部分 4px 长（`i%5===0`） | pixel-02 | 关闭 |

自审复核项（pixel-02 放大裁切）：山体 1px 墨线轮廓无断线/无滚边；小丘几乎无雪、主峰雪线约 46%；山麓岩石台座可见；云朵平底无「眼睛」弧线；雨丝不越过山脊；雨影过渡带绿→抖动→赭→砖红连续；四角纸牌文字无遮挡；悬停点状圈与 `+0 m` 标签可读。

## 未验证 / 已知限制

- 仅在 Chrome 1280×720、离线、单次 220px 竖直拖拽路径上验证；未验证触屏、移动端、其它宽高比与非整数缩放倍率。
- 性能数字（地形重绘 4.63ms、平均帧间隔 16.7ms）来自本机无头 Chrome 探针，不代表低端设备。
- UI 字体为系统字体（SimSun / 微软雅黑 / Consolas），非内嵌点阵字体；窗口缩放时字体不随像素栅格放大。
- 像素截图审核由主评审本人完成（逐张截图 + 放大裁切），未使用 Gemini 网页版复核。
- 自动脚本只证明浏览器健康、步骤、断言与离线约束；画面结论为主审看截图给出的主观判定。
