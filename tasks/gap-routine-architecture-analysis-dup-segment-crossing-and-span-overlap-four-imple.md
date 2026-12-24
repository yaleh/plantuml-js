---
id: gap-routine-architecture-analysis-dup-segment-crossing-and-span-overlap-four-imple
title: "architecture-analysis: The proper-segment-crossing predicate is written
  twice (orient()/segmentsCross at src/metrics/layout-metrics.ts:415-427 vs
  Math.sign()/crosses at src/layout/"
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
The proper-segment-crossing predicate is written twice (orient()/segmentsCross at src/metrics/layout-metrics.ts:415-427 vs Math.sign()/crosses at src/layout/routing/trunk-lanes.ts:43, already micro-drifted: epsilon 1e-9 vs none); per-polyline crossing counting is re-implemented four times (perEdgeCrossings:434, crossingCount:52, polylineCrossings:322, crossingCounts:561); 'polyline runs >=4px inside a rect' exists twice (polylineRunsInside:839 with FRAME_CROSSING_MIN_RUN=4 vs polylineRunsInsideRect:357 with a literal 4 and a structural rect type); and the underlying 1-D span-overlap test `Math.min(..) - Math.max(..)` is inlined 14x across 5 modules with no shared foundation leaf for axis-segment decomposition.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798111142702` · ts `2026-12-24T11:19:02.702Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-segment-crossing-and-span-overlap-four-implementations`
- 观测符号：`segmentsCross`、`perEdgeCrossings`、`crosses`、`crossingCount`、`polylineCrossings`、`crossingCounts`、`polylineRunsInside`、`polylineRunsInsideRect`、`withoutMergedTrunks`、`combsAmong`
- 涉及文件：
- `src/metrics/layout-metrics.ts:421`
- `src/metrics/layout-metrics.ts:434`
- `src/metrics/layout-metrics.ts:839`
- `src/layout/routing/trunk-lanes.ts:43`
- `src/layout/routing/trunk-lanes.ts:52`
- `src/layout/routing/fanout-trunk.ts:322`
- `src/layout/routing/fanout-trunk.ts:360`
- `src/layout/routing/grid-router.ts:561`
- `src/layout/routing/lane-spread.ts:102`
- `src/foundation/bundling.ts:94`
- kind：`duplication`
- verdict：`confirmed-duplication`

## Requested action
extract src/foundation/segments.ts (axisSegments(points), segmentsCross(a,b,c,d), spanOverlap(lo0,hi0,lo1,hi1), polylineRunsInsideRect(points,rect,minRun)) and import it from metrics/layout-metrics.ts, layout/routing/{trunk-lanes,fanout-trunk,grid-router,lane-spread}.ts and foundation/bundling.ts, keeping grid-router's binary-search sweep as a specialisation over the shared span test (must stay a foundation leaf with no import back into layout/metrics so directory cycles stay 0); AC-before-red: `grep -rnE 'Math\.min\(.*\) - Math\.max\(' src --include=*.ts | wc -l` == 14 and `grep -rnE 'function (crosses|segmentsCross|polylineRunsInside|polylineRunsInsideRect)\(' src --include=*.ts | wc -l` == 4 today, both 0 after outside src/foundation/segments.ts; AC-after: `npx vitest run` green, `archguard_detect_cycles(outputScope=package)` and `(outputScope=class)` still [], and rendered sample SVG sha256 values unchanged.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-segment-crossing-and-span-overlap-four-implementations` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-24T11:19:02.702Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-segment-crossing-and-span-overlap-four-implementations`（routine `architecture-analysis`，runId `architecture-analysis-1798111142702`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/metrics/layout-metrics.ts`
- `src/layout/routing/trunk-lanes.ts`
- `src/layout/routing/fanout-trunk.ts`
- `src/layout/routing/grid-router.ts`
- `src/layout/routing/lane-spread.ts`
- `src/foundation/bundling.ts`
- `tasks/gap-routine-architecture-analysis-dup-segment-crossing-and-span-overlap-four-imple.md`