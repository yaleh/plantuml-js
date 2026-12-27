---
id: gap-routine-architecture-analysis-dup-dense-node-spacing-three-copies
title: "architecture-analysis: The 36 px 'node gap inside packed (dense) blocks'
  is declared independently three times in one package — compound-block.ts:224
  and nested.ts:119 feed it into"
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
The 36 px 'node gap inside packed (dense) blocks' is declared independently three times in one package — compound-block.ts:224 and nested.ts:119 feed it into the same elk.spacing.nodeNode option — while compound/constants.ts already exists to host shared compound constants.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798370390719` · ts `2026-12-27T11:19:50.719Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-dense-node-spacing-three-copies`
- 观测符号：`DENSE_NODE_SPACING`
- 涉及文件：
- `src/layout/compound/box-pack.ts:38`
- `src/layout/compound/compound-block.ts:67`
- `src/layout/compound/nested.ts:25`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Move DENSE_NODE_SPACING into src/layout/compound/constants.ts and import it in all three modules; AC: one declaration, elk.spacing.nodeNode identical on the block and nested paths (asserted via tests/packing.test.ts and tests/layout-compound-proportion.test.ts), suite green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-dense-node-spacing-three-copies` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-27T11:19:50.719Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-dense-node-spacing-three-copies`（routine `architecture-analysis`，runId `architecture-analysis-1798370390719`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/layout/compound/box-pack.ts`
- `src/layout/compound/compound-block.ts`
- `src/layout/compound/nested.ts`
- `tasks/gap-routine-architecture-analysis-dup-dense-node-spacing-three-copies.md`