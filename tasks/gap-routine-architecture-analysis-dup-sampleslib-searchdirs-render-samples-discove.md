---
id: gap-routine-architecture-analysis-dup-sampleslib-searchdirs-render-samples-discove
title: "architecture-analysis: scripts/render-samples.mjs:235
  discoverPumlDirs(root) is byte-identical after identifier/literal
  normalization to scripts/samples-lib.mjs:26 searchDirs(root)"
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
scripts/render-samples.mjs:235 discoverPumlDirs(root) is byte-identical after identifier/literal normalization to scripts/samples-lib.mjs:26 searchDirs(root): both return [root, root/class, root/overview] guarded by existsSync + statSync().isDirectory (3 statements, 109 normalized chars); samples-lib.mjs is documented as the pure-helper module shared with tests/samples-manifest.test.ts and is already imported by render-samples.mjs:62 and render-docs.mjs:34.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798283984183` · ts `2026-12-26T11:19:44.183Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-sampleslib-searchdirs-render-samples-discoverpumldirs`
- 观测符号：`searchDirs`、`discoverPumlDirs`、`resolveSource`
- 涉及文件：
- `scripts/samples-lib.mjs:26`
- `scripts/render-samples.mjs:235`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Export searchDirs from scripts/samples-lib.mjs, import it in render-samples.mjs, delete the local discoverPumlDirs and repoint its two call sites (:246, :258); AC: `grep -c 'function discoverPumlDirs' scripts/render-samples.mjs` = 0, npx vitest run tests/samples-manifest.test.ts green, render-samples still resolves class/ and overview/ .puml inputs.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-sampleslib-searchdirs-render-samples-discoverpumldirs` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-26T11:19:44.183Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-sampleslib-searchdirs-render-samples-discoverpumldirs`（routine `architecture-analysis`，runId `architecture-analysis-1798283984183`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `scripts/samples-lib.mjs`
- `scripts/render-samples.mjs`
- `tasks/gap-routine-architecture-analysis-dup-sampleslib-searchdirs-render-samples-discove.md`