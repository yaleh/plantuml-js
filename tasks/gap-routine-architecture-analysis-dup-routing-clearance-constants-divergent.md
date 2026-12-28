---
id: gap-routine-architecture-analysis-dup-routing-clearance-constants-divergent
title: "architecture-analysis: NODE_CLEARANCE is a private constant declared
  three times in one package with three values (fanout-trunk 4, trunk-lanes 10,
  lane-spread 12) under the identic"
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
NODE_CLEARANCE is a private constant declared three times in one package with three values (fanout-trunk 4, trunk-lanes 10, lane-spread 12) under the identical doc wording 'Clearance between a ... segment and an unrelated node box', and FRAME_CLEARANCE is 10 in lane-spread vs the exported 12 in grid-router; fanout-trunk.ts:30 is an orphaned copy of the NODE_CLEARANCE doc comment stranded above REROUTE_CROSSING_BUDGET.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798456818067` · ts `2026-12-28T11:20:18.067Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-routing-clearance-constants-divergent`
- 观测符号：`NODE_CLEARANCE`、`FRAME_CLEARANCE`
- 涉及文件：
- `src/layout/routing/fanout-trunk.ts:37`
- `src/layout/routing/trunk-lanes.ts:20`
- `src/layout/routing/lane-spread.ts:25`
- `src/layout/routing/lane-spread.ts:27`
- `src/layout/routing/grid-router.ts:55`
- `src/layout/routing/fanout-trunk.ts:30`
- kind：`duplication`
- verdict：`confirmed-duplication`

## Requested action
Put the shared clearance values in src/layout/routing/constants.ts (or rename each to its pass-specific meaning and value) and keep grid-router's exported FRAME_CLEARANCE as the single frame-clearance source; AC: one NODE_CLEARANCE per documented meaning, no orphaned doc comment, suite green and rendered sample SVG sha256 unchanged.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-routing-clearance-constants-divergent` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-28T11:20:18.067Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-routing-clearance-constants-divergent`（routine `architecture-analysis`，runId `architecture-analysis-1798456818067`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/layout/routing/fanout-trunk.ts`
- `src/layout/routing/trunk-lanes.ts`
- `src/layout/routing/lane-spread.ts`
- `src/layout/routing/grid-router.ts`
- `tasks/gap-routine-architecture-analysis-dup-routing-clearance-constants-divergent.md`