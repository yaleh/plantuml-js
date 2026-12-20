---
id: gap-routine-architecture-analysis-metrics-package-role-mix
title: "architecture-analysis: src/metrics/layout-metrics.ts is a single-file
  package (1 file, 940 lines, 19 exports, fanOut=79 vs fanIn=6) mixing layout
  measurement (computeLayoutMetrics:"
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
src/metrics/layout-metrics.ts is a single-file package (1 file, 940 lines, 19 exports, fanOut=79 vs fanIn=6) mixing layout measurement (computeLayoutMetrics:265, computeMaxEmptyBlockRatio:710, perEdgeCrossings:433) with production routing primitives (findParallelBundles:808, ParallelBundle:801, BUNDLE_MIN_EDGES/BUNDLE_LATERAL_DISTANCE/BUNDLE_MIN_RUN:792-796) that src/layout/routing/fanout-trunk.ts:17 and trunk-lanes.ts:14 import, so the routing layer depends on the measurement package.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797765458756` · ts `2026-12-20T11:17:38.756Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|metrics-package-role-mix`
- 观测符号：`computeLayoutMetrics`、`findParallelBundles`、`ParallelBundle`、`BUNDLE_MIN_EDGES`
- 涉及文件：
- `src/metrics/layout-metrics.ts:265`
- `src/metrics/layout-metrics.ts:808`
- `src/layout/routing/fanout-trunk.ts:17`
- `src/layout/routing/trunk-lanes.ts:14`
- kind：`god-package`
- verdict：`confirmed`

## Requested action
Move ParallelBundle, findParallelBundles and the three BUNDLE_* constants into a foundation leaf module (src/foundation/bundling.ts, alongside edge-router.ts which already hosts shared geometry helpers) and import them from foundation in routing and in countParallelBundles, leaving metrics as measurement only; do not place them under src/layout while metrics imports them (layout/elk already imports metrics); AC: no src/layout file imports findParallelBundles from metrics, archguard package cycles remain 0, suite green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|metrics-package-role-mix` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-20T11:17:38.756Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `metrics-package-role-mix`（routine `architecture-analysis`，runId `architecture-analysis-1797765458756`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/metrics/layout-metrics.ts`
- `src/layout/routing/fanout-trunk.ts`
- `src/layout/routing/trunk-lanes.ts`
- `tasks/gap-routine-architecture-analysis-metrics-package-role-mix.md`