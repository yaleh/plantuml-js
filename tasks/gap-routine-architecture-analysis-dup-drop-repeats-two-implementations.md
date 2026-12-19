---
id: gap-routine-architecture-analysis-dup-drop-repeats-two-implementations
title: "architecture-analysis: Two private implementations of the same
  zero-length-segment filter with 1e-6 tolerance in the same routing package;
  both are unexported 3-5 line helpers, so "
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
Two private implementations of the same zero-length-segment filter with 1e-6 tolerance in the same routing package; both are unexported 3-5 line helpers, so archguard's >=6-statement/>=50-token scan cannot see them.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797679024612` · ts `2026-12-19T11:17:04.612Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-drop-repeats-two-implementations`
- 观测符号：`dropRepeats`
- 涉及文件：
- `src/layout/routing/lane-spread.ts:61`
- `src/layout/routing/fanout-trunk.ts:389`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Extract one dropRepeats into src/layout/routing/segments.ts and import it from both; AC: one definition, identical output on a fixture with consecutive duplicate points, npm test green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-drop-repeats-two-implementations` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-19T11:17:04.612Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-drop-repeats-two-implementations`（routine `architecture-analysis`，runId `architecture-analysis-1797679024612`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/layout/routing/lane-spread.ts`
- `src/layout/routing/fanout-trunk.ts`
- `tasks/gap-routine-architecture-analysis-dup-drop-repeats-two-implementations.md`