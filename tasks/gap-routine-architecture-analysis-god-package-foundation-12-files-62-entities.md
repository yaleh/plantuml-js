---
id: gap-routine-architecture-analysis-god-package-foundation-12-files-62-entities
title: "architecture-analysis: Fresh archguard scope a1122863 (generatedAt
  2026-12-26T11:25:26Z, 200 entities / 834 relations, after HEAD 85aa0b7;
  staleness=fresh): the size-only god-packa"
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
Fresh archguard scope a1122863 (generatedAt 2026-12-26T11:25:26Z, 200 entities / 834 relations, after HEAD 85aa0b7; staleness=fresh): the size-only god-package call (minFanIn=0, minFanOut=0, minFiles=20, minEntities=50) flags exactly one package — src/foundation, 12 files / 62 entities, reason [tooManyEntities] (default call annotates fanIn 378 / fanOut 36); model.ts (6) + layers.ts (4) + relation-semantics.ts (3) = 13 entities form a self-contained cluster whose only imports are ./model.js, so extracting them adds only foundation→foundation/model edges and drops foundation to 9 files / 49 entities with no new SCC.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798283984183` · ts `2026-12-26T11:19:44.183Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|god-package-foundation-12-files-62-entities`
- 观测符号：`PlantUmlModel`、`PlantUmlPackage`、`RelationType`、`packageLayer`、`relationSemantics`
- 涉及文件：
- `src/foundation/model.ts:128`
- `src/foundation/layers.ts:13`
- `src/foundation/relation-semantics.ts:149`
- `src/foundation/layout.ts:8`
- `src/foundation/labels.ts:11`
- kind：`god-package`
- verdict：`confirmed`

## Requested action
Extract src/foundation/{model,layers,relation-semantics}.ts into src/foundation/model/ and update importers layout.ts / labels.ts; AC: re-run archguard size-only god-package query (foundation no longer flagged), archguard_detect_cycles --output-scope package still cycles=[] maxScc=1, npm run typecheck + vitest green. Do NOT split the geometry files (rect/segments/orthogonality/edge-router/bundling) away from layout.ts — that partition re-forms a foundation/geometry ⇄ foundation/placement SCC (verified).

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|god-package-foundation-12-files-62-entities` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-26T11:19:44.183Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `god-package-foundation-12-files-62-entities`（routine `architecture-analysis`，runId `architecture-analysis-1798283984183`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Evidence（机械复核，2026-12-26，dispatch 链 worker 实跑）

复核对象是本 worktree 根上新跑出的 archguard scope（`archguard_analyze --sources src`，scope key 59826762，200 entities / 834 relations，staleness=fresh），⛔ 不是引用 finding 里的旧 scope a1122863。

- 修前（同参数 minFanIn=0 minFanOut=0 minFiles=20 minEntities=50）：`godPackages=[{packageName:"foundation", fanIn:378, fanOut:36, fileCount:12, entityCount:62, reasons:["tooManyEntities"]}]` —— 与 finding 逐字一致。
- 处置：`git mv` `src/foundation/{model,layers,relation-semantics}.ts` → `src/foundation/model/`（三者之间唯一的簇内依赖 `./model.js` 移动后仍指向同目录）；45 个 importer（src + tests）的 specifier 改为 `foundation/model/{model,layers,relation-semantics}.js`。按 finding 的红线，layout.ts 的 geometry 文件（rect/segments/orthogonality/edge-router/bundling）原地不动，未拆分。
- 修后同参数查询：`godPackages=[]`（foundation 不再被标记）。
- package stats 修后：`foundation: fileCount=9 entityCount=49`（修前 12 / 62）；`foundation/model: fileCount=3 entityCount=13`。
- `archguard_detect_cycles --output-scope package`：`cycles=[] maxScc=1`（修前 0 / 1；`foundation → foundation/model` 为单向边，delta=0，未引入新 SCC）。
- `npm run typecheck`：exit 0（`tsc -p tsconfig.test.json`，无输出）。
- `npx vitest run`：`Test Files 73 passed (73)` / `Tests 361 passed (361)`，exit 0。

ADR-007 暗轴读数（同一次机械运行的数值，不是散文）：

- L_G archguard-god-package: flagged_packages=0 (before=1), foundation_files=9 (before=12), foundation_entities=49 (before=62)
- L_D archguard-cycles: cycles=0, maxScc=1 (before cycles=0 / maxScc=1)

结论：修掉（不是「已有机制在管」）。

## Touches
- `src/foundation/model.ts`
- `src/foundation/layers.ts`
- `src/foundation/relation-semantics.ts`
- `src/foundation/model/model.ts`
- `src/foundation/model/layers.ts`
- `src/foundation/model/relation-semantics.ts`
- `src/foundation/layout.ts`
- `src/foundation/labels.ts`
- `src/core.ts`
- `src/layout/compound/block-placement.ts`
- `src/layout/compound/compound-block.ts`
- `src/layout/compound/compound.ts`
- `src/layout/compound/nested.ts`
- `src/layout/compound/placement-strategy.ts`
- `src/layout/compound/stub-orbit.ts`
- `src/layout/elk/elk-result.ts`
- `src/layout/elk/elk.ts`
- `src/layout/elk/strategy.ts`
- `src/layout/graph/elk-graph.ts`
- `src/layout/routing/fanout-trunk.ts`
- `src/layout/routing/package-endpoints.ts`
- `src/layout/viz/viz.ts`
- `src/metrics/layout-metrics.ts`
- `src/parse/parser.ts`
- `src/parse/serialize.ts`
- `src/render/svg.ts`
- `src/transform/transform.ts`
- `tests/bundling.test.ts`
- `tests/cross-package-routing.test.ts`
- `tests/edge-hierarchy.test.ts`
- `tests/elk-modules.test.ts`
- `tests/grouping.test.ts`
- `tests/gutter-routing.test.ts`
- `tests/hub-badge.test.ts`
- `tests/layout-arbitrary-elk-options.test.ts`
- `tests/layout-compound-proportion.test.ts`
- `tests/layout-metrics.test.ts`
- `tests/legend.test.ts`
- `tests/line-semantics.test.ts`
- `tests/metric-registry.test.ts`
- `tests/packing.test.ts`
- `tests/placement-strategy.test.ts`
- `tests/relation-semantics.test.ts`
- `tests/render-compartments.test.ts`
- `tests/render-engine.test.ts`
- `tests/render-member-max.test.ts`
- `tests/render.test.ts`
- `tests/serialize.test.ts`
- `tests/stub-grouping.test.ts`
- `tests/text-measure.test.ts`
- `tests/transform.test.ts`
- `tests/trunk-lanes.test.ts`
- `tests/viz.test.ts`
- `tasks/gap-routine-architecture-analysis-god-package-foundation-12-files-62-entities.md`