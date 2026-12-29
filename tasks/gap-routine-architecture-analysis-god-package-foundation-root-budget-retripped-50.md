---
id: gap-routine-architecture-analysis-god-package-foundation-root-budget-retripped-50
title: "architecture-analysis: Fresh scope 349ed915 (archguard_analyze of src
  @HEAD 1371589, scopeInfo.staleness=fresh): size-only detect_god_packages
  (minFanIn=0,minFanOut=0) returns exac"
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
Fresh scope 349ed915 (archguard_analyze of src @HEAD 1371589, scopeInfo.staleness=fresh): size-only detect_god_packages (minFanIn=0,minFanOut=0) returns exactly one package — foundation, entityCount=50 (get_package_stats: 9 files, 15 interfaces + 35 functions), reasons=[tooManyEntities] at the 50-entity budget; it was 49 one round earlier (2026-12-28, HEAD 1e77314) so the budget is exhausted again, and the still-closed leaf cluster rect(3)+orthogonality(3)+text-measure(4)+union-find(2)=12 entities imports only each other (orthogonality→rect) and nothing from foundation root — the same shape as the already-landed foundation/model extraction (adae907).

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798543221214` · ts `2026-12-29T11:20:21.214Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|god-package-foundation-root-budget-retripped-50`
- 观测符号：`rectsIntersect`、`isOrthogonal`、`countNonOrthogonalSegments`、`measureTextWidth`、`createUnionFind`
- 涉及文件：
- `src/foundation/rect.ts:15`
- `src/foundation/orthogonality.ts:24`
- `src/foundation/text-measure.ts:16`
- `src/foundation/union-find.ts:12`
- `src/foundation/layout.ts:12`
- `src/foundation/edge-router.ts:9`
- `src/foundation/bundling.ts:17`
- kind：`god-package`
- verdict：`confirmed-god-package`

## Requested action
Extract the closed geometry/measurement cluster {rect.ts, orthogonality.ts, text-measure.ts, union-find.ts} to src/foundation/geom/ and repoint the 12 importers (foundation/layout.ts, labels.ts, edge-router.ts, bundling.ts, layout/routing/*, metrics/layout-metrics.ts, render/svg.ts, layout/viz/viz.ts, tests/*); AC: get_package_stats foundation ≤40 entities, archguard_detect_cycles returns 0 package SCCs and a new foundation→foundation/geom edge with no return edge, `npx vitest run` green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|god-package-foundation-root-budget-retripped-50` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-29T11:20:21.214Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `god-package-foundation-root-budget-retripped-50`（routine `architecture-analysis`，runId `architecture-analysis-1798543221214`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/foundation/geom/rect.ts`
- `src/foundation/geom/orthogonality.ts`
- `src/foundation/geom/text-measure.ts`
- `src/foundation/geom/union-find.ts`
- `src/foundation/layout.ts`
- `src/foundation/edge-router.ts`
- `src/foundation/bundling.ts`
- `src/foundation/labels.ts`
- `src/layout/routing/lane-spread.ts`
- `src/layout/viz/viz.ts`
- `src/metrics/layout-metrics.ts`
- `src/render/svg.ts`
- `tests/text-measure.test.ts`
- `tests/union-find.test.ts`
- `tests/orthogonality.test.ts`
- `tests/members.test.ts`
- `tests/render-member-max.test.ts`
- `tasks/gap-routine-architecture-analysis-god-package-foundation-root-budget-retripped-50.md`

## 验证记录
- 复核（改动前，archguard scope `src` @ develop cea38a3）：`detect_god_packages(minFanIn=0,minFanOut=0,minEntities=50)` → `[{package: foundation, fileCount: 9, entityCount: 50, reasons: [tooManyEntities]}]`；`detect_cycles(outputScope=package)` → `cycles: [], maxScc: 1`。
- 处置：把自闭合叶子簇 `{rect, orthogonality, text-measure, union-find}`（共 12 entities）迁入 `src/foundation/geom/`，并将全部导入点重指（foundation root 的 layout/edge-router/labels/bundling，以及 layout/routing/lane-spread、layout/viz/viz、metrics/layout-metrics、render/svg 与 5 个直接引用它们的测试）；全仓 grep 旧路径零命中。
- 复核（改动后，同一 scope）：`detect_god_packages(...)` → `godPackages: []`；`get_package_stats` → `foundation entityCount=38 (fileCount=5)`、`foundation/geom entityCount=12 (fileCount=4)`；`detect_cycles(outputScope=package)` → `cycles: [], maxScc: 1`，新增 `foundation → foundation/geom` 边（`./geom/union-find.js` 等），无 `foundation/geom → foundation` 返回边。
- L_G archguard: godPackages=0; foundation.entityCount=38; foundation.fileCount=5; geom.entityCount=12; packageCycles=0; maxScc=1
- `npm run typecheck` exit 0。受影响用例：`npx vitest run tests/text-measure.test.ts tests/union-find.test.ts tests/orthogonality.test.ts tests/members.test.ts tests/render-member-max.test.ts tests/hub-badge.test.ts tests/layout-metrics.test.ts tests/grid-alignment.test.ts` → 8 files / 64 tests passed。全量 suite 由机械 fan-in 在本次退出后执行（本工作区无 scoped_command）。
- 实现提交：`8f6c528 refactor(foundation): extract geometry/measurement cluster into foundation/geom/`。