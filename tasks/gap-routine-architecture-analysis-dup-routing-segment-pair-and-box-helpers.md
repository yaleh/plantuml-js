---
id: gap-routine-architecture-analysis-dup-routing-segment-pair-and-box-helpers
title: "architecture-analysis: One 6-file package carries two identical
  consecutive-vertex-pair decomposers (fanout-trunk.ts:317 segs /
  trunk-lanes.ts:44 segmentsOf), two segment-vs-inflat"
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
One 6-file package carries two identical consecutive-vertex-pair decomposers (fanout-trunk.ts:317 segs / trunk-lanes.ts:44 segmentsOf), two segment-vs-inflated-box predicates (trunk-lanes.ts:36 hitsBox with pad / lane-spread.ts:293 segmentHitsBox) and three polyline crossing-count loops; archguard_detect_duplicates reports 0 groups over 819 functions because these bodies are 1-3 statements or structurally dissimilar, so the instrument cannot see them.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798456818067` · ts `2026-12-28T11:20:18.067Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-routing-segment-pair-and-box-helpers`
- 观测符号：`segs`、`segmentsOf`、`hitsBox`、`segmentHitsBox`、`crossingTotal`、`crossingCount`、`crossingCounts`、`polylineCrossings`
- 涉及文件：
- `src/layout/routing/fanout-trunk.ts:317`
- `src/layout/routing/trunk-lanes.ts:44`
- `src/layout/routing/trunk-lanes.ts:36`
- `src/layout/routing/lane-spread.ts:293`
- `src/layout/routing/fanout-trunk.ts:161`
- `src/layout/routing/grid-router.ts:563`
- kind：`duplication`
- verdict：`confirmed-duplication`

## Requested action
Export segmentPairs(points) from src/layout/routing/segments.ts and segmentOverlapsRect(a,b,rect,pad) from src/foundation/edge-router.ts (preserving the current bbox+pad semantics, not segmentCrossesRect's interior test) and consume them in fanout-trunk/trunk-lanes/lane-spread/grid-router; AC: one definition each outside the leaf, npx vitest run green, tests/baseline-compare.test.ts unchanged with rendered sample SVG sha256 identical, archguard package/class cycles still [].

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-routing-segment-pair-and-box-helpers` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-28T11:20:18.067Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-routing-segment-pair-and-box-helpers`（routine `architecture-analysis`，runId `architecture-analysis-1798456818067`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/layout/routing/fanout-trunk.ts`
- `src/layout/routing/trunk-lanes.ts`
- `src/layout/routing/lane-spread.ts`
- `src/layout/routing/grid-router.ts`
- `tasks/gap-routine-architecture-analysis-dup-routing-segment-pair-and-box-helpers.md`