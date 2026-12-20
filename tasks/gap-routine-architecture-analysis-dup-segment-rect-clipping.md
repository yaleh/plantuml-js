---
id: gap-routine-architecture-analysis-dup-segment-rect-clipping
title: "architecture-analysis: Liang-Barsky segment/rect clipping is implemented
  twice inside foundation: segmentIntersectsRect
  (src/foundation/labels.ts:76-99, boundary-inclusive clip clo"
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
Liang-Barsky segment/rect clipping is implemented twice inside foundation: segmentIntersectsRect (src/foundation/labels.ts:76-99, boundary-inclusive clip closure) and segmentCrossesRect (src/foundation/edge-router.ts:21-56, p/q arrays plus a t0/t1 midpoint interior guard); both clip the same four planes to one t0/t1 span, so one primitive exists twice (the exact-clone scan misses it because the statement shapes differ).

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797765458756` · ts `2026-12-20T11:17:38.756Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-segment-rect-clipping`
- 观测符号：`segmentIntersectsRect`、`segmentCrossesRect`
- 涉及文件：
- `src/foundation/labels.ts:76`
- `src/foundation/edge-router.ts:21`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Introduce one clipSegmentToRect(a,b,rect) in src/foundation/edge-router.ts returning the t0/t1 span and express both segmentIntersectsRect (boundary touch counts) and segmentCrossesRect (interior only via its midpoint guard) on top of it; AC: foundation tests for boundary-touch and interior-crossing both stay green and one t0/t1 clip implementation remains.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-segment-rect-clipping` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-20T11:17:38.756Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-segment-rect-clipping`（routine `architecture-analysis`，runId `architecture-analysis-1797765458756`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/foundation/labels.ts`
- `src/foundation/edge-router.ts`
- `tasks/gap-routine-architecture-analysis-dup-segment-rect-clipping.md`