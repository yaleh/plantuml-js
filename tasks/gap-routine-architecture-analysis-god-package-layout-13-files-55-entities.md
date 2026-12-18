---
id: gap-routine-architecture-analysis-god-package-layout-13-files-55-entities
title: "architecture-analysis: layout is the only package tripping size+coupling
  at strict thresholds (minFiles=10,minEntities=50,minFanIn/Out=100): 13 files /
  55 entities, fanOut=239 vs n"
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
layout is the only package tripping size+coupling at strict thresholds (minFiles=10,minEntities=50,minFanIn/Out=100): 13 files / 55 entities, fanOut=239 vs next non-foundation package 79, fanIn=4; compound.ts alone is 1362 lines with 14 exports and grid-router.ts is 657; package-cycle query returns evaluated=true, cycles=[], maxScc=1, and a proposed elk/->routing/ regroup has no back edge, so the split is cycle-safe.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797592615081` · ts `2026-12-18T11:16:55.081Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|god-package-layout-13-files-55-entities`
- 观测符号：`compoundLayout`、`gridPack`、`routeOrthogonal`、`ElkLayoutEngine`
- 涉及文件：
- `src/layout/compound.ts:1`
- `src/layout/grid-router.ts:1`
- `src/layout/elk.ts:1`
- kind：`god-package`
- verdict：`confirmed`

## Requested action
Split compound.ts's placement-strategy/packing clusters into <=400-line modules and regroup layout into acyclic subdirs elk/ (elk,elk-graph,elk-result,compound,placement-strategy,strategy), routing/ (grid-router,fanout-trunk,trunk-lanes,lane-spread,package-endpoints), viz/ (viz,render-dot); re-run `archguard query --cycles --output-scope package` and require cycles=[].

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|god-package-layout-13-files-55-entities` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-18T11:16:55.081Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `god-package-layout-13-files-55-entities`（routine `architecture-analysis`，runId `architecture-analysis-1797592615081`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/layout/compound.ts`
- `src/layout/grid-router.ts`
- `src/layout/elk.ts`
- `tasks/gap-routine-architecture-analysis-god-package-layout-13-files-55-entities.md`