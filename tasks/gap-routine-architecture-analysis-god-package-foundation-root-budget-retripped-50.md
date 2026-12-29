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
- [ ] `.quay/routine-findings.jsonl` 中 finding `god-package-foundation-root-budget-retripped-50`（routine `architecture-analysis`，runId `architecture-analysis-1798543221214`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/foundation/rect.ts`
- `src/foundation/orthogonality.ts`
- `src/foundation/text-measure.ts`
- `src/foundation/union-find.ts`
- `src/foundation/layout.ts`
- `src/foundation/edge-router.ts`
- `src/foundation/bundling.ts`
- `tasks/gap-routine-architecture-analysis-god-package-foundation-root-budget-retripped-50.md`