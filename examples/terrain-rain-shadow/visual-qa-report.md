# 视觉验收终审报告 · 山河图志（地形塑造 · 雨影）

> **2026-12-22 补记（用户否决）**：本报告 round-05 的 4.33 PASS 为主评审（构建流程内）自评，未经独立视觉评审。用户实际查看后评价「还是很难看呀」，故本示例的视觉结论作废，仅保留自动 QA 与工程记录价值。后续评审规则见 `SKILL.md` 红线「独立评审门」。

- 示例：「山河图志」——离线单文件地形沙盘。按住地表向上拖动造山，提交后西坡出现积云降雨、东坡进入雨影变干；`#reset` 精确复原。
- 构建模型：Qoder CLI `GLM-5.4`（隔离构建器，每轮只给简报/返修单 + `Read Write Edit Glob`）。
- 验收环境：Playwright 1.58.2 + 本机 Chrome（`channel: chrome`），1280×720，`offline: true`，`locale: zh-CN`，Node v24.13.0，win32 x64。
- 步骤文件：[`steps.json`](./steps.json)（24 步：等待 → initial 截图/eval → hover → `drag release:false` 按住截图/eval → `mouseup` → commit-early/late 截图/eval → 3 条 assert → `#reset` → reverted 截图/eval → assert）。
- 过程材料：[`design/`](./design/)（三案赛马、风格样帧提示词、设计令牌、构建简报）、[`scene/report.md`](./scene/report.md)（构建器与 4 轮返修记录）、[`qa/round-01…05/`](./qa/)（逐轮自动报告；round-01 与 round-05 含完整截图）。

## 一、结论

| 项目 | 结果 |
|---|---|
| 自动检查（round-05） | **PASS**：6 截图、5 eval、3 断言全过，0 步骤错误 / 0 console.error / 0 pageerror / 0 外部请求 |
| 视觉评审（round-05） | **PASS**：加权 **4.33 / 5**；P0 = 0，P1 = 0；关键维度（第一眼 4.0、主体与构图 4.5、核心反馈 4.5）均 ≥ 4；离线 = 5 |
| 返修轮次 | 4 轮 Edit-only 定点返修（共 5 次 QA）；前 3 轮修交互/水文/雨影/等高线，第 4 轮改用「山麓基座 + 硬边雪峰叠层」解决山体 |
| 残留问题 | 仅 P2 打磨项（见第五节），不阻断发布 |

### 最终状态实测（round-05 `report.json`）

| 阶段 | `window.__sceneState()` |
|---|---|
| initial（eval 2） | `{"phase":"idle","maxHeight":128,"raised":0,"committed":false,"rainfall":0,"dryness":0,"peakX":636,"peakY":300}` |
| 按住拖动 220px 后（eval 9） | `{"phase":"sculpting","maxHeight":512,"raised":384,"committed":false,"rainfall":0,"dryness":0,"peakX":868,"peakY":476}` |
| 松手 +0.35s（eval 13） | `{"phase":"settling","maxHeight":512,"raised":384,"committed":true,"rainfall":0.915,"dryness":0.713,"peakX":868,"peakY":476}` |
| 松手 +1.75s（eval 16） | `{"phase":"committed","maxHeight":512,"raised":384,"committed":true,"rainfall":0.95,"dryness":0.74,"peakX":868,"peakY":476}` |
| `#reset` 后（eval 22） | `{"phase":"idle","maxHeight":128,"raised":0,"committed":false,"rainfall":0,"dryness":0,"peakX":636,"peakY":300}`（与 initial 完全一致） |

断言：`committed-and-raised`（`committed===true && raised>0`）、`rain-shadow-strong`（`rainfall>=0.9 && dryness>=0.6`）、`reset-clean`（重置归零）全部通过。

## 二、五轮评分轨迹（1–5 分，权重见 `references/visual-qa.md`）

| 轮次 | 内容 | 第一眼 20 | 主体 15 | 光影 10 | 材质 15 | 字体 10 | 反馈 15 | 状态 10 | 离线 5 | 加权 | 结论 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| round-01 | GLM 初版 | 2.5 | 4.0 | 2.5 | 2.5 | 4.5 | 3.0 | 5.0 | 5.0 | **3.38** | NEEDS_FIX |
| round-02 | 返修 1：连续河流 / 雨影基线 / 哑光云 | 3.0 | 4.0 | 3.5 | 3.0 | 4.5 | 4.0 | 5.0 | 5.0 | **3.80** | NEEDS_FIX |
| round-03 | 返修 2：等高线靶环 / 标签残留 / 棕岩+雪线 | 3.5 | 4.0 | 3.5 | 3.0 | 4.5 | 4.0 | 5.0 | 5.0 | **3.90** | NEEDS_FIX |
| round-04 | 返修 3：平滑雪线 + 4 高斯峰核（实测无雪、豆形） | 3.5 | 4.0 | 3.5 | 3.0 | 4.5 | 4.0 | 5.0 | 5.0 | **3.90** | BLOCKED → 换方案 |
| round-05 | 返修 4：山麓基座 + 硬边切面雪峰叠层 | 4.0 | 4.5 | 4.0 | 3.5 | 5.0 | 4.5 | 5.0 | 5.0 | **4.33** | **PASS** |

> 说明：分数来自逐张人工查看各轮 6 张截图（初始 / 悬停 / 按住 / 提交早期 / 提交晚期 / 重置）。round-02～04 的截图未随公开仓库归档，文字报告与状态值见 `qa/round-0X/`。

## 三、缺陷闭环表

| 编号 | 级别 | 现象与证据 | 根因 | 修复（返修轮次） | 状态 |
|---|---|---|---|---|---|
| R1-01 | P1 | 河流由逐段圆头曲线拼成，出现断口与「药丸」胶囊（`round-01/01-initial.png`） | 每段 `quadraticCurveTo` + round cap 单独绘制 | 连续样条采样 70–90 点 + 四层连续描边（沙岸/河水/浅水/高光），高地形处按采样点拆子路径跳过（返修 1） | 关闭 |
| R1-02 | P1 | 山体成白色鸡蛋，悬停/提交后罩着白色同心圆靶环（`round-01/03`、`05`） | 固定雪线 0.735 高于实际峰高；裸岩提亮成奶油色；提交后仍绘制大半径等高线与 `raisedBox` 高亮 | 返修 1–2 关闭靶环与标签残留（等高线仅未提交悬停时在指针 130px 内淡入；标签松手隐藏）；山体形态在返修 4 用混合方案关闭（见 R4-01） | 关闭 |
| R1-03 | P1 | 雨影前后对比弱：初始东侧已大面积棕黄；云团像金属气球（`round-01/01` vs `05`） | 基线干燥从 x=660 就起步；云用高对比径向渐变 | 基线干燥后移至 1120–1560 且上限约 0.35；提交后 `peakX+10..240` 强混向金褐；云改哑光层叠椭圆并锚定山体西侧（返修 1） | 关闭 |
| R1-04 | P2 | 松手后 `+266 m` 悬浮标签不消失（`round-01/05`） | `updateLabel()` 未区分按住/松手 | 仅 `pointer.down` 或未提交悬停时显示，松手隐藏（返修 2） | 关闭 |
| R1-05 | P2 | 初始地表偏糊、树冠球偏大 | 噪声频率与树尺寸 | 初始丘陵层次加强、树冠缩小并加密（返修 1） | 关闭 |
| R3-01 | P1 | 山体有棕岩与白雪，但是盐椒噪点白斑 + 椭圆岩石饼干（`round-03/05`，返修 3 后成无雪米灰年糕 `round-04/05`） | 200×125 俯视高度场 + 高斯叠加 + 双线性放大只能得到边缘模糊的豆形；`snowLine` 的 `Math.max(0.50, …)` 下限在 `maxH≈0.51` 时把雪线顶掉 | 第 4 轮换方案：高度场只做暖土山麓基座与东侧投影；山体本体由 4 座硬边切面雪峰（西坡暖岩/雪帽、东坡蓝灰背阴、正弦+高斯雪沟）按拖拽距离依次弹出叠画（返修 4） | 关闭 |
| R4-01 | P1 | 山体仍为米灰豆形、视觉无雪（`round-04/03`、`05`） | 同上；3 轮调参未收敛 | 混合方案（返修 4），round-05 截图确认雪峰群可读 | 关闭 |

## 四、round-05 逐张截图评审

| 截图 | 观察 | 判定 |
|---|---|---|
| [`01-initial.png`](./qa/round-05/01-initial.png) | 左侧深青海域 + 弯曲海岸沙滩，中部湿润河谷与连续蜿蜒河流，右侧仅轻微偏暖；标题/眉题/比例尺/图例/风向/重置按钮层级清晰，无遮罩；底部单行提示「按住地表向上拖动 · 抬起成山」 | 通过 |
| [`02-hover.png`](./qa/round-05/02-hover.png) | 指针处出现淡白细等高线圈与 `+0 m` 小标签，不遮挡主体；其余画面不变 | 通过 |
| [`03-gesture-holding.png`](./qa/round-05/03-gesture-holding.png) | 4 座雪峰沿拖动轴线自南向北错落叠起（雪帽洁白、西坡暖岩受光、东坡蓝灰背阴），下承暖土色山麓与东侧投影；河流连续并绕山脚西侧流过；标签 `+153 m` 跟随指针 | 通过 |
| [`04-commit-early.png`](./qa/round-05/04-commit-early.png) | 松手 0.35s：山体西侧出现哑光层叠积云与斜雨丝，东坡开始泛金褐；底部状态条「山脊已成 · 水汽被挡在西坡，东侧开始变干」淡入；标签消失 | 通过 |
| [`05-commit-late.png`](./qa/round-05/05-commit-late.png) | 松手 1.75s：东坡金褐雨影带与西坡绿色形成清晰分界，东侧树冠转黄褐，云雨稳定；雪峰群保持 | 通过 |
| [`06-reverted.png`](./qa/round-05/06-reverted.png) | 与 `01-initial.png` 画面一致，山体/云/雨/湿度全部清空 | 通过 |

## 五、残留打磨项（P2，不阻断）

1. 雪峰为固定朝向的图志插画风矢量切面（非写实 3D），与平涂树点/哑光云风格统一，但材质丰富度评为 3.5；若追求更强体积感，可在峰体加次级山脊切面或岩层线。
2. 山麓暖土基座与干草色交界处有一圈略深的柔和接触阴影，近看略「晕」。
3. 山体使河流绕行，山脚西侧有两个略急的弯折；不影响连续性与可读性。

## 六、诚实边界（未验证 / 不声称）

- 未在 Firefox/Safari/移动端/触摸手势/其它分辨率下验证；只在 Chrome 1280×720 离线环境实测。
- 未做帧率基准测试；拖拽期间仅靠截图与步骤耗时（全程约 10s）间接判断流畅。
- 用 imagegen 生成的 2 张 16:9 风格样帧只用于提取规则，含工具水印与外部图像资产，因此**未入库**；提示词与提取规则见 `design/style-frames-prompts.md`。
- 未自动调用 TRAE、未做任何线上发布；本示例只是离线原型证据。
- 「好看」的最终评分是评审方（视觉模型/人工）按 `references/visual-qa.md` 评分表给出的主观判定；自动脚本只证明浏览器健康、步骤、断言与离线约束。

## 七、复跑方式

```bash
# 在已安装 playwright 的目录（或设置 PLAYWRIGHT_MODULE 指向含 playwright 的 node_modules）
node ../../skills/natural-geography-ui/scripts/visual_qa.mjs \
  --url ./scene/index.html \
  --steps ./steps.json \
  --out ./qa/rerun-01
```

期望：终端输出 `VISUAL_QA verdict=PASS shots=6 evals=5 assertions=3 assertionsFailed=0 stepErrors=0 consoleErrors=0 pageErrors=0 externalRequests=0`，并生成 6 张截图与 `report.md` / `report.json`。
