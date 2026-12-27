---
id: gap-routine-architecture-analysis-dup-package-prefix-two-declarations
title: "architecture-analysis: The package-id prefix 'pkg::' is declared twice
  as a public constant; compound/* node keys are built from the constants.ts
  copy while elk-result.ts:45 parses"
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
The package-id prefix 'pkg::' is declared twice as a public constant; compound/* node keys are built from the constants.ts copy while elk-result.ts:45 parses ids with the elk-graph.ts copy, so changing either literal silently stops package frames from mapping back to packages.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798370390719` · ts `2026-12-27T11:19:50.719Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-package-prefix-two-declarations`
- 观测符号：`PACKAGE_PREFIX`
- 涉及文件：
- `src/layout/graph/elk-graph.ts:12`
- `src/layout/compound/constants.ts:4`
- `src/layout/elk/elk-result.ts:45`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Declare PACKAGE_PREFIX once in a foundation leaf (e.g. src/foundation/model/model.ts) and have graph/elk-graph and compound/constants import/re-export it; AC: exactly one 'pkg::' literal in src, archguard package+class cycles stay 0, tests/package.test.ts and layout suites green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-package-prefix-two-declarations` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-27T11:19:50.719Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-package-prefix-two-declarations`（routine `architecture-analysis`，runId `architecture-analysis-1798370390719`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/foundation/layout.ts`
- `src/layout/graph/elk-graph.ts`
- `src/layout/compound/constants.ts`
- `src/layout/elk/elk-result.ts`
- `tasks/gap-routine-architecture-analysis-dup-package-prefix-two-declarations.md`