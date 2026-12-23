---
id: gap-routine-architecture-analysis-dup-chrome-helper-triplicated
title: "architecture-analysis: chromeBin() is byte-identical in 3 scripts
  (extracted bodies diff only by one reflowed throw new Error(...)); the
  headless-Chrome flag list (--headless/--dis"
status: ready
labels:
  - gap
  - routine-filed
  - architecture-analysis
parent: null
children: []
extra: {}
---
## Finding
chromeBin() is byte-identical in 3 scripts (extracted bodies diff only by one reflowed throw new Error(...)); the headless-Chrome flag list (--headless/--disable-gpu/--no-sandbox/--hide-scrollbars/--force-device-scale-factor=1/--window-size/--screenshot) and the MAX_PNG_PIXELS guard+screenshot() are likewise replicated, and `grep -c google-chrome-stable scripts/*.mjs` = 3 with no shared chrome module.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798024712244` · ts `2026-12-23T11:18:32.244Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-chrome-helper-triplicated`
- 观测符号：`chromeBin`、`screenshot`、`rawShotArgs`
- 涉及文件：
- `scripts/measure-svg-text.mjs:36`
- `scripts/render-docs.mjs:66`
- `scripts/render-samples.mjs:113`
- `scripts/render-docs.mjs:92`
- `scripts/render-samples.mjs:141`
- kind：`duplication`
- verdict：`confirmed-duplication`

## Requested action
extract scripts/chrome.mjs exporting chromeBin() + screenshot() and import it from measure-svg-text.mjs / render-docs.mjs / render-samples.mjs; AC-before-red: `grep -rc google-chrome-stable scripts/*.mjs | awk -F: '{s+=$2} END{print s}'` == 3 now, == 1 after, and `npm run docs:check` plus `node scripts/render-samples.mjs` stay exit 0.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-chrome-helper-triplicated` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-23T11:18:32.244Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-chrome-helper-triplicated`（routine `architecture-analysis`，runId `architecture-analysis-1798024712244`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
复核（改动前）：`grep -rc google-chrome-stable scripts/*.mjs | awk -F: '{s+=$2} END{print s}'` = 3（measure-svg-text / render-docs / render-samples 各 1）；`grep -rn 'function chromeBin' scripts/*.mjs` 命中 3 处，`grep -rn 'function screenshot' scripts/*.mjs` 命中 2 处；finding 描述的问题复现。

处置（已修掉，commit 459da33）：
- 新增 `scripts/chrome.mjs`：唯一 `chromeBin()`（候选 CHROME_BIN → google-chrome → google-chrome-stable → chromium → chromium-browser → chrome，首个 `--version` 成功者缓存）、`screenshot()`（含 MAX_PNG_PIXELS=100e6 守卫）、以及 `rawShotArgs()`（render-samples 并行平铺需要的 `run()`/`runAsync()` 两种形态）。
- `scripts/measure-svg-text.mjs`：删除本地 `chromeBin`，改 `import { chromeBin } from './chrome.mjs'`（仍本地 `execFileSync` 跑 `--dump-dom`）。
- `scripts/render-docs.mjs`：删除本地 `chromeBin`/`MAX_PNG_PIXELS`/`screenshot`，改 `import { screenshot } from './chrome.mjs'`；顺带收敛未用的 `execFileSync`/`basename` import。
- `scripts/render-samples.mjs`：删除本地 `chromeBin`/`MAX_PNG_PIXELS`/`screenshot`/`rawShotArgs`，改 `import { screenshot, rawShotArgs } from './chrome.mjs'`；顺带收敛未用的 `execFileSync`/`promisify`/`execFile` import。

处置后实跑读数（本 worktree 提交 459da33）：
- L_D code: googleChromeStableFiles=1, chromeBinDefinitions=1, screenshotDefinitions=1（before=3/3/2；`grep -rc google-chrome-stable scripts/*.mjs | awk -F: '{s+=$2} END{print s}'` = 1，命中仅 `scripts/chrome.mjs`）
- 行为判据实跑：`npm run docs:check` exit 0（docs/gallery.md up to date）；`node scripts/render-samples.mjs` exit 0（4 records）。

## Touches
- `scripts/chrome.mjs`
- `scripts/measure-svg-text.mjs`
- `scripts/render-docs.mjs`
- `scripts/render-samples.mjs`
- `tasks/gap-routine-architecture-analysis-dup-chrome-helper-triplicated.md`