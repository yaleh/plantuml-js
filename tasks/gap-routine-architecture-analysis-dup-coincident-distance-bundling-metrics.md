---
id: gap-routine-architecture-analysis-dup-coincident-distance-bundling-metrics
title: "architecture-analysis: The 0.5 'segments closer than this are one drawn
  line' threshold is declared privately twice in two packages — bundling.ts:27
  (used at :83 to decide two para"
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
The 0.5 'segments closer than this are one drawn line' threshold is declared privately twice in two packages — bundling.ts:27 (used at :83 to decide two parallel segments are one comb) and layout-metrics.ts:780 (used at :565 by isCoincident) — so the pass that merges trunks and the metric that counts its leftovers ('Count of the combs findParallelBundles finds') can drift to different notions of a merged line; this is the same finding the 2026-12-28 round confirmed but could not file (rejected on the per-window rate cap) and no task exists for it.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798543221214` · ts `2026-12-29T11:20:21.214Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-coincident-distance-bundling-metrics`
- 观测符号：`COINCIDENT_DISTANCE`、`findParallelBundles`、`isCoincident`
- 涉及文件：
- `src/foundation/bundling.ts:27`
- `src/metrics/layout-metrics.ts:780`
- `src/metrics/layout-metrics.ts:565`
- `src/foundation/bundling.ts:83`
- kind：`duplication`
- verdict：`confirmed-duplication`

## Requested action
Export COINCIDENT_DISTANCE from src/foundation/segments.ts (leaf both packages already import) and import it in bundling.ts and layout-metrics.ts; AC: exactly one `COINCIDENT_DISTANCE = 0.5` declaration in src/, tests/bundling.test.ts and tests/layout-metrics.test.ts green, rendered metrics baseline unchanged.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-coincident-distance-bundling-metrics` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-29T11:20:21.214Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-coincident-distance-bundling-metrics`（routine `architecture-analysis`，runId `architecture-analysis-1798543221214`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/foundation/bundling.ts`
- `src/metrics/layout-metrics.ts`
- `tasks/gap-routine-architecture-analysis-dup-coincident-distance-bundling-metrics.md`