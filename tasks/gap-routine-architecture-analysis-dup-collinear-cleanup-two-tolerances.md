---
id: gap-routine-architecture-analysis-dup-collinear-cleanup-two-tolerances
title: "architecture-analysis: Collinear interior-point removal is implemented
  twice in one directory with different epsilons (dropCollinear 1e-6 vs simplify
  0.01 + its own repeat check) e"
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
Collinear interior-point removal is implemented twice in one directory with different epsilons (dropCollinear 1e-6 vs simplify 0.01 + its own repeat check) even though routing/segments.ts was created to host exactly this clean-up once, so a ~5e-3 bend is collapsed by one pass and preserved by the other.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798370390719` · ts `2026-12-27T11:19:50.719Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-collinear-cleanup-two-tolerances`
- 观测符号：`dropCollinear`、`simplify`、`dropRepeats`
- 涉及文件：
- `src/layout/routing/fanout-trunk.ts:374`
- `src/layout/routing/grid-router.ts:610`
- `src/layout/routing/segments.ts:19`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Add one dropCollinear/simplify helper (single tolerance) to src/layout/routing/segments.ts and call it from grid-router.dogLeg and fanout-trunk; AC: no local collinear splice loop remains in grid-router.ts or fanout-trunk.ts, tests/fanout-trunk.test.ts plus grid-alignment/gutter-routing suites and full vitest green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-collinear-cleanup-two-tolerances` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-27T11:19:50.719Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-collinear-cleanup-two-tolerances`（routine `architecture-analysis`，runId `architecture-analysis-1798370390719`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
- 复核：finding 属实 —— `dropCollinear`（fanout-trunk，1e-6）与 `simplify`（grid-router，0.01 + 自有 repeat check）在同一目录各实现一遍共线内点清理，epsilon 不同。
- 处置：在 `src/layout/routing/segments.ts` 增加单一 `simplifyPolyline`（去重 + 共线内点，单一 `CLEANUP_EPSILON=0.01`），`grid-router.ts`（lattice 路径 + dogLeg）与 `fanout-trunk.ts` 均改调它，并删除两处本地共线 splice 循环。
- 复核命令：`grep -rn "dropCollinear\|function simplify\|splice(i, 1)" src/layout/routing/grid-router.ts src/layout/routing/fanout-trunk.ts` → 无匹配（AC「无本地共线 splice 循环」成立）。
- typecheck：`npx tsc -p tsconfig.test.json` → exit 0。
- vitest 定向实跑：`tests/{segments,fanout-trunk,grid-alignment,gutter-routing,cross-package-routing,grid-columns,orthogonality,bundling,layout-metrics}.test.ts` = 64/64 通过（14 + 50）；full suite 由派发链 fan-in 执行。
- L_G archguard: cycles=0 maxScc=1 (scope src, evaluated=true)
- L_D archguard: duplicateGroups=0 files=45 functions=819 (scope src)

## Touches
- `src/layout/routing/fanout-trunk.ts`
- `src/layout/routing/grid-router.ts`
- `src/layout/routing/segments.ts`
- `tasks/gap-routine-architecture-analysis-dup-collinear-cleanup-two-tolerances.md`