---
id: gap-routine-architecture-analysis-dup-union-find-find-two-implementations
title: "architecture-analysis: archguard duplicates group hash 90643c7ce08db450
  (42 tokens, 3 statements, savableLines=4) is the same path-halving union-find
  find closure over a parent ind"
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
archguard duplicates group hash 90643c7ce08db450 (42 tokens, 3 statements, savableLines=4) is the same path-halving union-find find closure over a parent index array, re-declared in clusterSegments (src/layout/routing/lane-spread.ts:117-120) and combsAmong (src/metrics/layout-metrics.ts:863-866); the default 6-statement/50-token floor hides it (0 groups at defaults), it is visible at minStatements=3/minTokens=30.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797765458756` · ts `2026-12-20T11:17:38.756Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-union-find-find-two-implementations`
- 观测符号：`find`
- 涉及文件：
- `src/layout/routing/lane-spread.ts:117`
- `src/metrics/layout-metrics.ts:863`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Extract one createUnionFind(parent)/findRoot helper into a foundation leaf (src/foundation/union-find.ts) and use it in both clusterSegments and combsAmong; both consumers already import foundation, so no new package edge and no directory SCC; AC: archguard duplicate scan at default 6-statement/50-token thresholds reports 0 groups and the full suite stays green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-union-find-find-two-implementations` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-20T11:17:38.756Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-union-find-find-two-implementations`（routine `architecture-analysis`，runId `architecture-analysis-1797765458756`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/layout/routing/lane-spread.ts`
- `src/metrics/layout-metrics.ts`
- `tasks/gap-routine-architecture-analysis-dup-union-find-find-two-implementations.md`