#!/usr/bin/env node
/**
 * Natural Geography UI — visual QA runner.
 * Uses Playwright + installed Chrome, 1280x720, offline by default for local files.
 * Captures screenshots, console/page errors, external requests, eval values and assertions.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const TOOL = 'natural-geography-ui/visual_qa';
const VERSION = '1.1.0';

const HELP = `Natural Geography UI · visual QA runner ${VERSION}

用法:
  node visual_qa.mjs --url <file|http-url> [--steps steps.json] [--out qa/round-01] [options]

参数:
  --url <path|url>      入口文件或 URL；CLI 优先于 steps 文件中的 url。
                        相对路径：CLI 相对当前目录，steps 文件内相对 steps 所在目录。
  --steps <file>        steps JSON（数组，或 { url, width, height, offline, steps: [...] }）。
  --out <dir>           证据输出目录；必须不存在或为空，证据只追加不覆盖。
                        默认 ./visual-qa/<时间戳>。
  --width <px>          视口宽度，默认 1280。
  --height <px>         视口高度，默认 720。
  --channel <name>      浏览器通道，默认 chrome；可用 chromium（需先 npx playwright install chromium）或 none。
  --offline / --online  强制离线 / 关闭离线。默认：本地文件离线，http 入口在线。验收必须离线。
  --headed              显示浏览器窗口，便于调试。
  --timeout <ms>        导航与选择器等待超时，默认 15000。
  -h, --help            显示本帮助。

步骤类型:
  wait/sleep {ms} | shot {name, fullPage?} | move/hover {x,y,steps?}
  click {x,y | selector, button?, clickCount?} | mousedown {x,y,button?} | mouseup {button?}
  drag {from:[x,y], to:[x,y], steps?, holdMs?, moveDelayMs?, postHoldMs?, release?}
  wheel {deltaY, deltaX?, x?, y?} | key {key}
  eval {name, script} | assert {name, script, message?}

脚本表达式可以是 JS 表达式（window.__sceneState()）或箭头函数（() => window.__sceneState()）。
退出码: 0 PASS · 1 FAIL（页面/步骤/断言失败，仍写报告）· 2 参数/依赖/启动错误。

依赖解析:
  playwright 依次从当前目录、脚本位置、环境变量 PLAYWRIGHT_BASE 查找；
  也可设 PLAYWRIGHT_MODULE 指向模块路径（如 C:/proj/node_modules/playwright）。
`;

function firstLine(error) {
  const text = error && error.message ? error.message : String(error);
  return text.split('\n')[0].trim();
}

function parseIntStrict(value, name) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || Math.floor(n) !== n) throw new Error(`参数 --${name} 必须是正整数：${value}`);
  return n;
}

function parseArgs(argv) {
  const args = {
    url: null, steps: null, out: null,
    width: 1280, height: 720,
    channel: process.env.QA_CHANNEL || 'chrome',
    timeout: 15000, headed: false, offline: null, help: false,
  };
  const explicit = new Set();
  const valueFlags = new Set(['url', 'steps', 'out', 'width', 'height', 'channel', 'timeout']);
  for (let i = 0; i < argv.length; i++) {
    const raw = argv[i];
    if (raw === '-h' || raw === '--help') { args.help = true; continue; }
    if (raw === '--headed') { args.headed = true; explicit.add('headed'); continue; }
    if (raw === '--offline') { args.offline = true; explicit.add('offline'); continue; }
    if (raw === '--online') { args.offline = false; explicit.add('offline'); continue; }
    if (!raw.startsWith('--')) throw new Error(`无法识别的参数：${raw}`);
    const eq = raw.indexOf('=');
    const key = eq === -1 ? raw.slice(2) : raw.slice(2, eq);
    if (!valueFlags.has(key)) throw new Error(`未知参数：--${key}`);
    let value;
    if (eq !== -1) value = raw.slice(eq + 1);
    else {
      value = argv[++i];
      if (value === undefined) throw new Error(`参数 --${key} 缺少值`);
    }
    switch (key) {
      case 'url': args.url = value; break;
      case 'steps': args.steps = value; break;
      case 'out': args.out = value; break;
      case 'width': args.width = parseIntStrict(value, key); break;
      case 'height': args.height = parseIntStrict(value, key); break;
      case 'channel': args.channel = value; break;
      case 'timeout': args.timeout = parseIntStrict(value, key); break;
    }
    explicit.add(key);
  }
  return { args, explicit };
}

function loadStepsSpec(args, explicit, cwd) {
  const spec = { steps: [] };
  let stepsDir = cwd;
  let stepsFile = null;
  if (args.steps) {
    stepsFile = path.resolve(cwd, args.steps);
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(stepsFile, 'utf8'));
    } catch (error) {
      if (error && error.code === 'ENOENT') throw new Error(`steps 文件不存在：${stepsFile}`);
      throw new Error(`无法读取/解析 steps JSON：${stepsFile}：${firstLine(error)}`);
    }
    if (Array.isArray(parsed)) spec.steps = parsed;
    else if (parsed && typeof parsed === 'object') Object.assign(spec, parsed);
    else throw new Error('steps JSON 顶层必须是数组或对象');
    if (spec.steps === undefined) spec.steps = [];
    if (!Array.isArray(spec.steps)) throw new Error('steps 必须是数组');
    stepsDir = path.dirname(stepsFile);
  }
  if (!explicit.has('url') && typeof spec.url === 'string' && spec.url.trim()) {
    args.url = spec.url.trim();
    args.urlBaseDir = stepsDir;
  }
  if (!explicit.has('width') && Number.isInteger(spec.width) && spec.width > 0) args.width = spec.width;
  if (!explicit.has('height') && Number.isInteger(spec.height) && spec.height > 0) args.height = spec.height;
  if (!explicit.has('offline') && typeof spec.offline === 'boolean') args.offline = spec.offline;
  let steps = spec.steps;
  if (steps.length === 0) steps = [{ type: 'wait', ms: 800 }, { type: 'shot', name: 'initial' }];
  return { steps, stepsFile };
}

function resolveEntryUrl(rawUrl, baseDir) {
  const url = String(rawUrl || '').trim();
  if (!url) throw new Error('缺少入口：请用 --url 或 steps 文件的 url 指定 index.html。');
  if (/^[a-zA-Z]:[\\/]/.test(url) || url.startsWith('\\\\')) {
    const abs = path.resolve(url);
    if (!fs.existsSync(abs)) throw new Error(`入口文件不存在：${abs}`);
    return pathToFileURL(abs).href;
  }
  if (/^https?:\/\//i.test(url) || /^file:\/\//i.test(url)) return url;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)) throw new Error(`不支持的入口协议：${url}`);
  const abs = path.resolve(baseDir || process.cwd(), url);
  if (!fs.existsSync(abs)) throw new Error(`入口文件不存在：${abs}`);
  return pathToFileURL(abs).href;
}

function prepareOutDir(outArg, cwd) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outDir = outArg ? path.resolve(cwd, outArg) : path.join(cwd, 'visual-qa', stamp);
  if (fs.existsSync(outDir)) {
    let stat;
    try { stat = fs.statSync(outDir); } catch (error) { throw new Error(`无法访问输出目录：${outDir}：${firstLine(error)}`); }
    if (!stat.isDirectory()) throw new Error(`输出路径已存在且不是目录：${outDir}`);
    const entries = fs.readdirSync(outDir);
    if (entries.length > 0) {
      throw new Error(`输出目录已存在且非空：${outDir}。证据只追加不覆盖，请改用新目录（如 round-02）。`);
    }
  } else {
    fs.mkdirSync(outDir, { recursive: true });
  }
  return outDir;
}

function loadPlaywright() {
  const bases = [];
  if (process.env.PLAYWRIGHT_BASE) bases.push(process.env.PLAYWRIGHT_BASE);
  bases.push(path.join(process.cwd(), '__visual_qa__.cjs'));
  bases.push(import.meta.url);
  const details = [];
  for (const base of bases) {
    try {
      const req = createRequire(base);
      const pw = req('playwright');
      let version = null;
      try { version = req('playwright/package.json').version; } catch { /* optional */ }
      return { pw, version };
    } catch (error) {
      details.push(firstLine(error));
    }
  }
  if (process.env.PLAYWRIGHT_MODULE) {
    try {
      const req = createRequire(import.meta.url);
      const pw = req(process.env.PLAYWRIGHT_MODULE);
      let version = null;
      try { version = req('playwright/package.json').version; } catch { /* optional */ }
      return { pw, version };
    } catch (error) {
      details.push(firstLine(error));
    }
  }
  throw new Error(
    '未找到 playwright（需要 Node 18+）。请在含 playwright 依赖的项目目录运行，或先 `npm i -D playwright`，' +
    '也可设置 PLAYWRIGHT_MODULE 指向模块路径。尝试记录：' + details.slice(0, 2).join(' | ')
  );
}

function safeName(value, fallback) {
  const raw = String(value ?? fallback).trim();
  const cleaned = raw
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
}

function briefJson(value, max = 800) {
  let text;
  try { text = JSON.stringify(value); } catch { text = String(value); }
  if (text === undefined) text = String(value);
  return text.length > max ? text.slice(0, max) + '…' : text;
}

function requirePoint(step, label) {
  const x = Number(step.x);
  const y = Number(step.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`${label} 需要数字坐标 x, y`);
  return { x, y };
}

async function evaluateScript(page, script) {
  const source = String(script).trim().replace(/;+\s*$/, '');
  // Playwright evaluates strings as expressions. Wrap once so expressions, arrow functions and IIFEs all work.
  return page.evaluate(`(() => { const __qaValue = (${source}); return typeof __qaValue === 'function' ? __qaValue() : __qaValue; })()`);
}

function mdCell(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
}

function renderMarkdown(r) {
  const lines = [];
  lines.push('# Visual QA 自动报告', '');
  lines.push(`- 结论：**${r.verdict}**`);
  lines.push(`- 入口：\`${r.url}\``);
  lines.push(`- 输出目录：\`${r.outDir}\``);
  lines.push(`- 环境：Node ${r.env.node} · ${r.env.platform} · channel \`${r.env.channel}\` · Playwright ${r.env.playwright || 'unknown'} · ${r.env.viewport.width}×${r.env.viewport.height} · offline=${r.env.offline} · locale=${r.env.locale}`);
  lines.push(`- 时间：${r.startedAt} → ${r.finishedAt}（${r.durationMs} ms）`);
  if (r.stepsFile) lines.push(`- steps：\`${r.stepsFile}\``);
  lines.push('');
  lines.push('## 自动检查', '', '| 检查 | 结果 |', '|---|---:|');
  lines.push(`| 导航 | ${r.navigation.ok ? '成功' : '失败' + (r.navigation.error ? '：' + mdCell(r.navigation.error) : '')} |`);
  lines.push(`| 截图 | ${r.counts.shots} |`);
  lines.push(`| eval 状态读取 | ${r.counts.evals} |`);
  lines.push(`| assert 断言 | ${r.counts.assertions}（失败 ${r.counts.assertionsFailed}） |`);
  lines.push(`| 步骤执行错误 | ${r.counts.stepErrors} |`);
  lines.push(`| 控制台错误 console.error | ${r.counts.consoleErrors} |`);
  lines.push(`| 页面异常 pageerror | ${r.counts.pageErrors} |`);
  lines.push(`| 外部请求 | ${r.counts.externalRequests} |`);
  lines.push(`| 警告（不阻断） | ${r.consoleWarnings.length} |`);
  lines.push('');
  lines.push('## 步骤', '', '| # | 类型 | 执行 | 说明 |', '|---:|---|---|---|');
  if (r.steps.length === 0) lines.push('| - | - | - | （未执行） |');
  for (const s of r.steps) {
    const notes = [];
    if (s.ms !== undefined) notes.push(`wait ${s.ms}ms`);
    if (s.file) notes.push(`截图 \`${s.file}\``);
    if (s.eval) notes.push(`eval \`${s.eval}\``);
    if (s.assertion) notes.push(`assert \`${s.assertion}\` → ${s.assertOk ? '通过' : '失败'}`);
    if (s.selector) notes.push(`selector \`${s.selector}\``);
    if (s.error) notes.push(`错误：${s.error}`);
    lines.push(`| ${s.index} | ${mdCell(s.type)} | ${s.ok ? 'ok' : '失败'} | ${mdCell(notes.join('；'))} |`);
  }
  lines.push('');
  lines.push('## 状态读取（eval）', '');
  if (r.evals.length === 0) lines.push('（无）');
  else {
    lines.push('| 步骤 | 名称 | 值 |', '|---:|---|---|');
    for (const e of r.evals) lines.push(`| ${e.step} | ${mdCell(e.name)} | \`${mdCell(briefJson(e.value, 600))}\` |`);
  }
  lines.push('');
  lines.push('## 断言（assert）', '');
  if (r.assertions.length === 0) lines.push('（无）');
  else {
    lines.push('| 步骤 | 名称 | 结果 | 实际值 |', '|---:|---|---|---|');
    for (const a of r.assertions) lines.push(`| ${a.step} | ${mdCell(a.name)} | ${a.ok ? '通过' : '失败'} | \`${mdCell(briefJson(a.value, 300))}\` |`);
  }
  lines.push('');
  lines.push('## 截图（必须逐张人工/视觉评审）', '');
  if (r.shots.length === 0) lines.push('（无）');
  else for (const shot of r.shots) lines.push(`- [${shot.file}](./${shot.file}) — ${mdCell(shot.name)}`);
  lines.push('');
  lines.push('## 失败详情', '');
  if (r.failures.length === 0) lines.push('（无）');
  else for (const f of r.failures) lines.push(`- ${f}`);
  lines.push('');
  lines.push('## 控制台错误', '');
  if (r.consoleErrors.length === 0) lines.push('（无）');
  else for (const e of r.consoleErrors) lines.push(`- ${mdCell(e.text)} @ ${mdCell(e.location && e.location.url ? `${e.location.url}:${e.location.lineNumber}:${e.location.columnNumber}` : 'unknown')}`);
  lines.push('');
  lines.push('## 页面异常（pageerror）', '');
  if (r.pageErrors.length === 0) lines.push('（无）');
  else for (const e of r.pageErrors) lines.push(`- ${mdCell(e.message)}`);
  lines.push('');
  lines.push('## 外部请求', '');
  if (r.externalRequests.length === 0) lines.push('（无）');
  else for (const e of r.externalRequests) lines.push(`- \`${e.method}\` ${mdCell(e.resourceType)} ${mdCell(e.url)}${e.blocked ? '（已拦截）' : ''}`);
  lines.push('');
  lines.push('> 说明：本报告只覆盖浏览器健康、步骤执行与显式断言；画面是否达到视觉标准，必须按 `references/visual-qa.md` 逐张评审截图。');
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const cwd = process.cwd();
  const { args, explicit } = parseArgs(process.argv.slice(2));
  if (args.help) { process.stdout.write(HELP); return 0; }

  const { steps, stepsFile } = loadStepsSpec(args, explicit, cwd);
  const rawUrl = args.url || 'index.html';
  const entryUrl = resolveEntryUrl(rawUrl, args.urlBaseDir || cwd);
  const entryIsHttp = /^https?:\/\//i.test(entryUrl);
  const offline = args.offline === null ? !entryIsHttp : args.offline;
  const outDir = prepareOutDir(args.out, cwd);
  if (offline && entryIsHttp) {
    console.error('警告：--offline 对 http(s) 入口通常会导致导航失败；本地单文件验收请用 file:// 或文件路径。');
  }

  const { pw, version: pwVersion } = loadPlaywright();
  const { chromium } = pw;
  const channel = ['none', 'default', ''].includes(args.channel) ? undefined : args.channel;
  const startedAt = new Date();
  const t0 = Date.now();

  let browser;
  try {
    try {
      browser = await chromium.launch({ channel, headless: !args.headed });
    } catch (error) {
      throw new Error(
        `无法启动浏览器（channel=${args.channel}）：${firstLine(error)}。请确认本机已安装 Chrome；` +
        '若要用 Playwright 自带 Chromium，先运行 `npx playwright install chromium` 再传 `--channel chromium`；`--channel none` 使用默认启动。'
      );
    }

    const context = await browser.newContext({
      viewport: { width: args.width, height: args.height },
      deviceScaleFactor: 1,
      locale: 'zh-CN',
      offline,
      reducedMotion: 'no-preference',
    });

    const externalRequests = [];
    const seenExternal = new Set();
    const isExternal = (rawUrlValue) => {
      if (!/^https?:\/\//i.test(rawUrlValue)) return false;
      if (!entryIsHttp) return true;
      try { return new URL(rawUrlValue).origin !== new URL(entryUrl).origin; } catch { return true; }
    };
    const recordExternal = (entry) => {
      const key = `${entry.method} ${entry.resourceType} ${entry.url}`;
      if (seenExternal.has(key)) return;
      seenExternal.add(key);
      externalRequests.push(entry);
    };

    if (offline && !entryIsHttp) {
      await context.route(/^https?:\/\//i, async (route) => {
        const req = route.request();
        recordExternal({ url: req.url(), method: req.method(), resourceType: req.resourceType(), blocked: true });
        await route.abort('blockedbyclient').catch(() => {});
      });
    }

    const page = await context.newPage();
    const consoleErrors = [];
    const consoleWarnings = [];
    const pageErrors = [];

    page.on('request', (req) => {
      if (!isExternal(req.url())) return;
      recordExternal({ url: req.url(), method: req.method(), resourceType: req.resourceType(), blocked: offline });
    });
    page.on('websocket', (ws) => {
      const wsUrl = ws.url();
      const external = entryIsHttp
        ? (() => { try { return new URL(wsUrl).origin !== new URL(entryUrl).origin; } catch { return true; } })()
        : true;
      if (external) recordExternal({ url: wsUrl, method: 'WS', resourceType: 'websocket', blocked: offline });
    });
    page.on('console', (msg) => {
      const type = msg.type();
      if (type === 'error') consoleErrors.push({ text: msg.text(), location: msg.location() });
      else if (type === 'warning') consoleWarnings.push({ text: msg.text() });
    });
    page.on('pageerror', (error) => {
      pageErrors.push({
        message: error && error.message ? error.message : String(error),
        stack: String(error && error.stack ? error.stack : '').split('\n').slice(0, 4).join('\n'),
      });
    });

    const navigation = { ok: false, status: null, error: null };
    try {
      const response = await page.goto(entryUrl, { waitUntil: 'load', timeout: args.timeout });
      navigation.status = response ? response.status() : null;
      if (navigation.status !== null && navigation.status >= 400) {
        navigation.ok = false;
        navigation.error = `HTTP ${navigation.status}`;
      } else {
        navigation.ok = true;
      }
      await page.waitForTimeout(80);
    } catch (error) {
      navigation.ok = false;
      navigation.error = firstLine(error);
    }

    const shots = [];
    const evals = [];
    const assertions = [];
    const stepsLog = [];
    const failures = [];
    let stepErrors = 0;
    let assertionsFailed = 0;
    const rel = (file) => path.relative(outDir, file).replace(/\\/g, '/');

    if (!navigation.ok) {
      failures.push(`导航失败：${navigation.error || 'unknown'}`);
    } else {
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const entry = { index: i, type: step && typeof step.type === 'string' ? step.type : 'unknown', ok: false };
        try {
          if (!step || typeof step !== 'object' || Array.isArray(step)) throw new Error('step 必须是对象');
          const type = step.type;
          switch (type) {
            case 'wait':
            case 'sleep': {
              const ms = Number(step.ms ?? 500);
              if (!Number.isFinite(ms) || ms < 0) throw new Error('wait.ms 必须是非负数字');
              await page.waitForTimeout(ms);
              entry.ms = ms;
              break;
            }
            case 'shot': {
              await page.evaluate(() => new Promise((resolve) => {
                requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
              })).catch(() => {});
              const file = path.join(outDir, `${String(shots.length + 1).padStart(2, '0')}-${safeName(step.name, 'shot')}.png`);
              await page.screenshot({ path: file, fullPage: !!step.fullPage });
              const rec = { file: rel(file), name: step.name || `shot-${shots.length + 1}`, step: i, fullPage: !!step.fullPage };
              shots.push(rec);
              entry.file = rec.file;
              break;
            }
            case 'move':
            case 'hover': {
              const { x, y } = requirePoint(step, type);
              await page.mouse.move(x, y, { steps: Number.isInteger(step.steps) && step.steps > 0 ? step.steps : 1 });
              break;
            }
            case 'click': {
              if (typeof step.selector === 'string' && step.selector.trim()) {
                const locator = page.locator(step.selector).first();
                await locator.click({
                  timeout: args.timeout,
                  button: step.button || 'left',
                  clickCount: step.clickCount || 1,
                });
                entry.selector = step.selector;
              } else {
                const { x, y } = requirePoint(step, 'click');
                await page.mouse.click(x, y, { button: step.button || 'left', clickCount: step.clickCount || 1 });
              }
              break;
            }
            case 'mousedown': {
              const { x, y } = requirePoint(step, 'mousedown');
              await page.mouse.move(x, y);
              await page.mouse.down({ button: step.button || 'left' });
              break;
            }
            case 'mouseup': {
              await page.mouse.up({ button: step.button || 'left' });
              break;
            }
            case 'drag': {
              const from = step.from;
              const to = step.to;
              if (!Array.isArray(from) || from.length !== 2 || !Array.isArray(to) || to.length !== 2) {
                throw new Error('drag 需要 from:[x,y] 与 to:[x,y]');
              }
              const [fx, fy, tx, ty] = [from[0], from[1], to[0], to[1]].map(Number);
              if (![fx, fy, tx, ty].every(Number.isFinite)) throw new Error('drag 坐标必须是数字');
              const n = Number.isInteger(step.steps) && step.steps > 0 ? step.steps : 14;
              const holdMs = Number.isFinite(Number(step.holdMs)) ? Number(step.holdMs) : 80;
              const moveDelayMs = Number.isFinite(Number(step.moveDelayMs)) ? Number(step.moveDelayMs) : 16;
              const postHoldMs = Number.isFinite(Number(step.postHoldMs)) ? Number(step.postHoldMs) : 40;
              const button = step.button || 'left';
              await page.mouse.move(fx, fy);
              await page.mouse.down({ button });
              if (holdMs > 0) await page.waitForTimeout(holdMs);
              for (let s = 1; s <= n; s++) {
                const k = s / n;
                await page.mouse.move(fx + (tx - fx) * k, fy + (ty - fy) * k);
                if (moveDelayMs > 0) await page.waitForTimeout(moveDelayMs);
              }
              if (postHoldMs > 0) await page.waitForTimeout(postHoldMs);
              if (step.release !== false) await page.mouse.up({ button });
              break;
            }
            case 'wheel': {
              const x = Number.isFinite(Number(step.x)) ? Number(step.x) : Math.round(args.width / 2);
              const y = Number.isFinite(Number(step.y)) ? Number(step.y) : Math.round(args.height / 2);
              const deltaY = Number(step.deltaY);
              const deltaX = Number(step.deltaX ?? 0);
              if (!Number.isFinite(deltaY)) throw new Error('wheel 需要数字 deltaY');
              if (!Number.isFinite(deltaX)) throw new Error('wheel.deltaX 必须是数字');
              await page.mouse.move(x, y);
              await page.mouse.wheel(deltaX, deltaY);
              break;
            }
            case 'key': {
              if (typeof step.key !== 'string' || !step.key) throw new Error('key 需要字符串 key');
              await page.keyboard.press(step.key);
              break;
            }
            case 'eval': {
              if (typeof step.script !== 'string' || !step.script.trim()) throw new Error('eval 需要 script 字符串');
              const value = await evaluateScript(page, step.script);
              const rec = { step: i, name: step.name || `eval-${evals.length + 1}`, ok: true, value: value === undefined ? null : value };
              evals.push(rec);
              entry.eval = rec.name;
              break;
            }
            case 'assert': {
              if (typeof step.script !== 'string' || !step.script.trim()) throw new Error('assert 需要 script 字符串');
              const raw = await evaluateScript(page, step.script);
              const value = raw === undefined ? null : raw;
              const ok = !!raw;
              const rec = {
                step: i,
                name: step.name || `assert-${assertions.length + 1}`,
                ok,
                expected: 'truthy',
                value,
                message: step.message || null,
              };
              assertions.push(rec);
              entry.assertion = rec.name;
              entry.assertOk = ok;
              if (!ok) {
                assertionsFailed++;
                failures.push(`断言失败 [${rec.name}]${rec.message ? '：' + rec.message : ''}（实际值：${briefJson(value, 300)}）`);
              }
              break;
            }
            default:
              throw new Error(`未知步骤类型：${type}`);
          }
          entry.ok = true;
        } catch (error) {
          entry.ok = false;
          entry.error = firstLine(error);
          stepErrors++;
          failures.push(`步骤 #${i}（${entry.type}）失败：${entry.error}`);
        }
        stepsLog.push(entry);
      }
    }

    if (consoleErrors.length) failures.push(`控制台错误 ${consoleErrors.length} 条`);
    if (pageErrors.length) failures.push(`页面异常 ${pageErrors.length} 条`);
    if (externalRequests.length) failures.push(`外部请求 ${externalRequests.length} 条`);

    const finishedAt = new Date();
    const verdict = failures.length === 0 ? 'PASS' : 'FAIL';
    const report = {
      tool: TOOL,
      version: VERSION,
      verdict,
      url: entryUrl,
      outDir,
      stepsFile,
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      durationMs: Date.now() - t0,
      env: {
        node: process.version,
        platform: `${process.platform} ${process.arch}`,
        channel: args.channel,
        playwright: pwVersion,
        viewport: { width: args.width, height: args.height },
        offline,
        locale: 'zh-CN',
        headed: args.headed,
      },
      navigation,
      counts: {
        shots: shots.length,
        evals: evals.length,
        assertions: assertions.length,
        assertionsFailed,
        stepErrors,
        consoleErrors: consoleErrors.length,
        pageErrors: pageErrors.length,
        externalRequests: externalRequests.length,
      },
      failures,
      steps: stepsLog,
      shots,
      evals,
      assertions,
      consoleErrors,
      consoleWarnings,
      pageErrors,
      externalRequests,
    };

    fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(outDir, 'report.md'), renderMarkdown(report), 'utf8');

    console.log(
      `VISUAL_QA verdict=${verdict} shots=${shots.length} evals=${evals.length} assertions=${assertions.length} ` +
      `assertionsFailed=${assertionsFailed} stepErrors=${stepErrors} consoleErrors=${consoleErrors.length} ` +
      `pageErrors=${pageErrors.length} externalRequests=${externalRequests.length}`
    );
    console.log(`report=${path.join(outDir, 'report.md')}`);
    if (verdict !== 'PASS') {
      for (const line of failures.slice(0, 8)) console.error(`  - ${line}`);
      if (failures.length > 8) console.error(`  ... 其余 ${failures.length - 8} 条见 report.md`);
    }
    return verdict === 'PASS' ? 0 : 1;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

main()
  .then((code) => { process.exitCode = code; })
  .catch((error) => {
    console.error(`VISUAL_QA_ERROR ${firstLine(error)}`);
    if (process.env.DEBUG) console.error(error && error.stack ? error.stack : error);
    process.exitCode = 2;
  });
