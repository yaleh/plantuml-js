---
id: gap-routine-architecture-analysis-duplicate-orthogonality-predicate-layout-vs-edge
title: "architecture-analysis: Same predicate implemented twice with the same
  0.01 epsilon: isOrthogonal(points) returns false iff any run has |dx|>0.01 &&
  |dy|>0.01, and countNonOrthogona"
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
Same predicate implemented twice with the same 0.01 epsilon: isOrthogonal(points) returns false iff any run has |dx|>0.01 && |dy|>0.01, and countNonOrthogonalSegments(points) counts a segment iff NOT((|dx|>0.01 && |dy|<=0.01) || (|dy|>0.01 && |dx|<=0.01)) — so isOrthogonal(p) === (countNonOrthogonalSegments(p) === 0); the repo already paid for exactly this drift class once (axisSegments/segmentsCross tolerance split fixed in 52b1211, now single-sourced in src/foundation/segments.ts). It is a cycle-constrained duplicate: src/foundation/edge-router.ts:8 imports Point/EdgeLayout/NodeLayout from src/foundation/layout.ts, so the naive fix (layout.ts importing edge-router.ts) closes a layout⇄edge-router file cycle.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798197568645` · ts `2026-12-25T11:19:28.645Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|duplicate-orthogonality-predicate-layout-vs-edge-router`
- 观测符号：`isOrthogonal`、`countNonOrthogonalSegments`
- 涉及文件：
- `src/foundation/layout.ts:469`
- `src/foundation/layout.ts:12`
- `src/foundation/edge-router.ts:98`
- `src/foundation/edge-router.ts:8`
- kind：`duplication`
- verdict：`confirmed-duplicate-with-tolerance-drift-risk`

## Requested action
extract: move interface Point (src/foundation/layout.ts:12) into the existing leaf src/foundation/rect.ts (re-export from layout.ts for compatibility), then host one shared isOrthogonal/countNonOrthogonalSegments pair in a leaf that imports only rect.ts, and have layout.ts and edge-router.ts both call it; AC = predicate equivalence over the existing polyline corpus plus directory-cycle test stays green (node --test of the cycle guard / archguard-runner readDirectoryCycleReading returns 0).

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|duplicate-orthogonality-predicate-layout-vs-edge-router` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-25T11:19:28.645Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `duplicate-orthogonality-predicate-layout-vs-edge-router`（routine `architecture-analysis`，runId `architecture-analysis-1798197568645`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/foundation/layout.ts`
- `src/foundation/edge-router.ts`
- `tasks/gap-routine-architecture-analysis-duplicate-orthogonality-predicate-layout-vs-edge.md`