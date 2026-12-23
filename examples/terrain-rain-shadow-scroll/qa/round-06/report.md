# Visual QA 自动报告

- 结论：**PASS**
- 入口：`file:///C:/Users/18547/Documents/Qoder/2026-12-20/4419e456/glm-skill-validation/atlas-v3/scene/index.html`
- 输出目录：`C:\Users\18547\Documents\Qoder\2026-12-20\4419e456\glm-skill-validation\atlas-v3\qa\round-06`
- 环境：Node v24.13.0 · win32 x64 · channel `chrome` · Playwright 1.58.2 · 1280×720 · offline=true · locale=zh-CN
- 时间：2026-12-23T00:36:20.684Z → 2026-12-23T00:36:30.865Z（10181 ms）
- steps：`C:\Users\18547\Documents\Qoder\2026-12-20\4419e456\glm-skill-validation\atlas-v3\steps.json`

## 自动检查

| 检查 | 结果 |
|---|---:|
| 导航 | 成功 |
| 截图 | 6 |
| eval 状态读取 | 5 |
| assert 断言 | 3（失败 0） |
| 步骤执行错误 | 0 |
| 控制台错误 console.error | 0 |
| 页面异常 pageerror | 0 |
| 外部请求 | 0 |
| 警告（不阻断） | 0 |

## 步骤

| # | 类型 | 执行 | 说明 |
|---:|---|---|---|
| 0 | wait | ok | wait 900ms |
| 1 | shot | ok | 截图 `01-initial.png` |
| 2 | eval | ok | eval `initial-state` |
| 3 | move | ok |  |
| 4 | wait | ok | wait 250ms |
| 5 | shot | ok | 截图 `02-hover.png` |
| 6 | drag | ok |  |
| 7 | wait | ok | wait 120ms |
| 8 | shot | ok | 截图 `03-gesture-holding.png` |
| 9 | eval | ok | eval `holding-state` |
| 10 | mouseup | ok |  |
| 11 | wait | ok | wait 350ms |
| 12 | shot | ok | 截图 `04-commit-early.png` |
| 13 | eval | ok | eval `commit-early-state` |
| 14 | wait | ok | wait 1400ms |
| 15 | shot | ok | 截图 `05-commit-late.png` |
| 16 | eval | ok | eval `commit-late-state` |
| 17 | assert | ok | assert `committed-and-raised` → 通过 |
| 18 | assert | ok | assert `rain-shadow-strong` → 通过 |
| 19 | click | ok | selector `#reset` |
| 20 | wait | ok | wait 500ms |
| 21 | shot | ok | 截图 `06-reverted.png` |
| 22 | eval | ok | eval `reverted-state` |
| 23 | assert | ok | assert `reset-clean` → 通过 |

## 状态读取（eval）

| 步骤 | 名称 | 值 |
|---:|---|---|
| 2 | initial-state | `{"phase":"idle","maxHeight":128,"raised":0,"committed":false,"rainfall":0,"dryness":0,"peakX":636,"peakY":300}` |
| 9 | holding-state | `{"phase":"sculpting","maxHeight":605,"raised":477,"committed":false,"rainfall":0,"dryness":0,"peakX":875,"peakY":184}` |
| 13 | commit-early-state | `{"phase":"settling","maxHeight":605,"raised":477,"committed":true,"rainfall":0.896,"dryness":0.698,"peakX":875,"peakY":184}` |
| 16 | commit-late-state | `{"phase":"committed","maxHeight":605,"raised":477,"committed":true,"rainfall":0.95,"dryness":0.74,"peakX":875,"peakY":184}` |
| 22 | reverted-state | `{"phase":"idle","maxHeight":128,"raised":0,"committed":false,"rainfall":0,"dryness":0,"peakX":636,"peakY":300}` |

## 断言（assert）

| 步骤 | 名称 | 结果 | 实际值 |
|---:|---|---|---|
| 17 | committed-and-raised | 通过 | `true` |
| 18 | rain-shadow-strong | 通过 | `true` |
| 23 | reset-clean | 通过 | `true` |

## 截图（必须逐张人工/视觉评审）

- [01-initial.png](./01-initial.png) — initial
- [02-hover.png](./02-hover.png) — hover
- [03-gesture-holding.png](./03-gesture-holding.png) — gesture-holding
- [04-commit-early.png](./04-commit-early.png) — commit-early
- [05-commit-late.png](./05-commit-late.png) — commit-late
- [06-reverted.png](./06-reverted.png) — reverted

## 失败详情

（无）

## 控制台错误

（无）

## 页面异常（pageerror）

（无）

## 外部请求

（无）

> 说明：本报告只覆盖浏览器健康、步骤执行与显式断言；画面是否达到视觉标准，必须按 `references/visual-qa.md` 逐张评审截图。
