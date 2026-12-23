# 示例 · 山河图志（青绿山水长卷版）

用 `natural-geography-ui` skill 走完整新流程产出的离线单文件交互场景（美术方向：三案赛马胜者 A《千里江山》青绿山水长卷）：按住谷地向上拖动，一列青绿山峰从云气中层层立起；松手后西坡出现墨云斜雨，干湿锋面从东向西扫过，东侧地面/山体/松林渐染赭黄赭红（雨影），西侧保持青绿；`#reset` 精确复原。

- 直接打开 [`scene/index.html`](./scene/index.html)（离线单文件，0 外部请求，1280×720 视口最佳）
- 终审结论、四轮独立评审轨迹与缺陷关闭表：[`visual-qa-report.md`](./visual-qa-report.md)
- 构建记录与渲染结构：[`scene/report.md`](./scene/report.md)
- 赛马与美术方向：[`design/race.md`](./design/race.md)、[`design/art-direction.md`](./design/art-direction.md)（风格样帧含 AI 生成水印，仅本地留存，未入库）
- 自动验收步骤：[`steps.json`](./steps.json)；逐轮报告：[`qa/`](./qa/)（11 轮；round-11 含完整截图；`review-round-*.md` 为独立评审原文）

| 初始 | 按住造山 | 松手早期（锋面扫过） | 提交完成（雨影） |
|---|---|---|---|
| ![initial](./qa/round-11/01-initial.png) | ![holding](./qa/round-11/03-gesture-holding.png) | ![early](./qa/round-11/04-commit-early.png) | ![late](./qa/round-11/05-commit-late.png) |

## 验收结论速览

| 项目 | 结果 |
|---|---|
| 自动 QA（round-11） | **PASS**：6 截图 / 5 eval / 3 断言 / 0 报错 / 0 外部请求 |
| 独立视觉评审（round-11，盲评） | **PASS 4.32 / 5**：P0=0、P1=0，核心四项 ≥4，离线 5；P2 残余 5 条 |
| 独立评审轨迹 | round-04 3.95 NEEDS_FIX → round-06 3.85 NEEDS_FIX → round-08 4.00 NEEDS_FIX → **round-11 4.32 PASS** |

## 亮点（相对写实版 / 像素版的变化）

- **换骨不换皮**：告别「俯视高度场 + 程序化噪声」，用散点透视手卷 + 多峰叠脊矿物渐变层峦 + 干湿双底图，直接绕开「年糕山」上限。
- **分级造山**：每帧在草稿画布按峰阈值逐级立起（低拖只冒小石绿岗，越拖峰数越多、越高越宽，主峰高出背景山），山脚纵向渐隐 + 径向团雾 + 背后气晕。
- **移动干湿锋面**：`edge = peakX + 14 + (1-a)²·330`，锋后全干、锋面带 58/64px 从东向西扫过；静态底图与动态新山干版共用同一条锋线——东坡转赭、西坡保青绿，且无大面积半透混色脏带。
- **墨块叠染雨云**：300×140 密度场（15 团块 + fbm 噪声）→ 硬阈值不规则剪影、腹核深墨、云瓣叠染、仅左上留纸白、叠纸纹；雨丝自云底以下「\」向斜落（与西风一致），底部渐隐。
- **真实状态**：`peakX/peakY` 用与绘制相同的轮廓采样求真实最高点（满拖实测 835 / 163）；`settling` 2.2s，350ms 抓拍与 eval 中段（0.547 / 0.426）均与终态（0.95 / 0.74）明显分段。

## 复跑验收

需要 Node.js 18+ 与 `playwright`（使用本机 Chrome，`channel: "chrome"`；如 node_modules 不在当前目录可设 `PLAYWRIGHT_MODULE` 指向它）：

```bash
node ../../skills/natural-geography-ui/scripts/visual_qa.mjs \
  --url ./scene/index.html --steps ./steps.json --out ./qa/rerun-01
```

注意 `--out` 目录必须不存在或为空（证据只追加不覆盖）。
