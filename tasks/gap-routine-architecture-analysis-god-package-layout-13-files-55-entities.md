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
- [x] `.quay/routine-findings.jsonl` 中 finding `god-package-layout-13-files-55-entities`（routine `architecture-analysis`，runId `architecture-analysis-1797592615081`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
复核（改动前，worktree 基线 a755071）：`archguard analyze --sources src` 后 layout scope 读数为 14 files / 58 entities；`archguard_detect_god_packages`（scope=layout）返回 reasons=[tooManyFiles,tooManyEntities]。finding 描述的问题复现。

处置（已修掉，commit 3c21751）：把 1337 行的 `compound.ts` 拆成 9 个 <=400 行模块（compound 202 / block-placement 324 / box-pack 275 / compound-block 359 / nested 151 / stub-orbit 142 等），并把扁平的 `src/layout/` 重组成 5 个无环子包：
- `layout/elk/`：elk, elk-result, strategy（3 files）
- `layout/graph/`：elk-graph, edge-points（2 files，共享叶子）
- `layout/compound/`：compound, compound-block, box-pack, block-placement, nested, stub-orbit, placement-strategy, options, constants（9 files）
- `layout/routing/`：grid-router, fanout-trunk, trunk-lanes, lane-spread, package-endpoints（5 files）
- `layout/viz/`：viz, render-dot（2 files）

处置后实跑读数（archguard，worktree 本次提交）：
- L_D layout/compound: files=9 entities=22（strict minFiles=10 / minEntities=50 均不触发）
- L_D layout/elk: files=3 entities=12
- L_D layout/graph: files=2 entities=12
- L_D layout/routing: files=5 entities=14
- L_D layout/viz: files=2 entities=9
- L_D layout god-packages: count=0（同一 strict 阈值下不再有任何 layout 包命中）
- L_G archguard: cycles=0, maxScc=1（package scope，evaluated=true）
- L_G archguard: edgeDeletions 中 layout/compound->layout/graph、layout/elk->layout/compound、layout/elk->layout/routing 等依赖均 delta=0（无环）

验证：`npx tsc -p tsconfig.test.json --noEmit` 通过；重组的直接消费测试 9 个文件 38 条全绿（edge-points / elk-modules / elk-strategy / grid-columns / gutter-routing / trunk-lanes / placement-strategy / layout-foundation / viz）；全量 suite 由 driver fan-in 执行。

剩留读数说明：`archguard_detect_god_packages` 在全局 strict 阈值下仍报 `foundation` highFanIn=367；这是共享最底层的既有设计（foundation 7 files / 49 entities，不触发 size 阈值），与 finding 的 layout concept 无关，不在本任务的 Touches/请求范围内。

## Touches
- `src/layout/compound.ts`
- `src/layout/compound/compound.ts`
- `src/layout/compound/compound-block.ts`
- `src/layout/compound/box-pack.ts`
- `src/layout/compound/block-placement.ts`
- `src/layout/compound/nested.ts`
- `src/layout/compound/stub-orbit.ts`
- `src/layout/compound/placement-strategy.ts`
- `src/layout/compound/options.ts`
- `src/layout/compound/constants.ts`
- `src/layout/graph/elk-graph.ts`
- `src/layout/graph/edge-points.ts`
- `src/layout/elk/elk.ts`
- `src/layout/elk/elk-result.ts`
- `src/layout/elk/strategy.ts`
- `src/layout/routing/grid-router.ts`
- `src/layout/routing/fanout-trunk.ts`
- `src/layout/routing/trunk-lanes.ts`
- `src/layout/routing/lane-spread.ts`
- `src/layout/routing/package-endpoints.ts`
- `src/layout/viz/viz.ts`
- `src/layout/viz/render-dot.ts`
- `src/core.ts`
- `src/index.ts`
- `examples/demo.ts`
- `tests/cross-package-routing.test.ts`
- `tests/edge-points.test.ts`
- `tests/elk-modules.test.ts`
- `tests/elk-strategy.test.ts`
- `tests/grid-alignment.test.ts`
- `tests/grid-columns.test.ts`
- `tests/gutter-routing.test.ts`
- `tests/hub-badge.test.ts`
- `tests/layering.test.ts`
- `tests/layer-order.test.ts`
- `tests/layout-arbitrary-elk-options.test.ts`
- `tests/layout-aspect-ratio-option.test.ts`
- `tests/layout-foundation.test.ts`
- `tests/placement-strategy.test.ts`
- `tests/ports.test.ts`
- `tests/render-compartments.test.ts`
- `tests/trunk-lanes.test.ts`
- `tests/viz.test.ts`
- `tasks/gap-routine-architecture-analysis-god-package-layout-13-files-55-entities.md`
