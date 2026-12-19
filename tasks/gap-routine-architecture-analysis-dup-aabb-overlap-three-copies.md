---
id: gap-routine-architecture-analysis-dup-aabb-overlap-three-copies
title: "architecture-analysis: Byte-identical AABB overlap predicate exists 3x;
  layout-metrics.ts:21 already imports rectsIntersect yet redefines it as
  rectsOverlap at :493, and foundation"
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
Byte-identical AABB overlap predicate exists 3x; layout-metrics.ts:21 already imports rectsIntersect yet redefines it as rectsOverlap at :493, and foundation/layout.ts re-declares Rect as a private Box at :471 to host boxesOverlap.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797679024612` · ts `2026-12-19T11:17:04.612Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-aabb-overlap-three-copies`
- 观测符号：`rectsIntersect`、`rectsOverlap`、`boxesOverlap`
- 涉及文件：
- `src/foundation/labels.ts:63`
- `src/metrics/layout-metrics.ts:493`
- `src/foundation/layout.ts:478`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Export one rectsIntersect from foundation, delete rectsOverlap/boxesOverlap and use Rect; AC: grep finds a single definition, layout-metrics and layout import it, npm test + typecheck green, directory SCC count stays 0.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-aabb-overlap-three-copies` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-19T11:17:04.612Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-aabb-overlap-three-copies`（routine `architecture-analysis`，runId `architecture-analysis-1797679024612`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/foundation/labels.ts`
- `src/metrics/layout-metrics.ts`
- `src/foundation/layout.ts`
- `tasks/gap-routine-architecture-analysis-dup-aabb-overlap-three-copies.md`