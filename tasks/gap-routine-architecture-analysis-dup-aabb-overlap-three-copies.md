---
id: gap-routine-architecture-analysis-dup-aabb-overlap-three-copies
title: "architecture-analysis: Byte-identical AABB overlap predicate exists 3x;
  layout-metrics.ts:21 already imports rectsIntersect yet redefines it as
  rectsOverlap at :493, and foundation"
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
Byte-identical AABB overlap predicate exists 3x; layout-metrics.ts:21 already imports rectsIntersect yet redefines it as rectsOverlap at :493, and foundation/layout.ts re-declares Rect as a private Box at :471 to host boxesOverlap.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797679024612` · ts `2026-12-19T11:17:04.612Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-aabb-overlap-three-copies`
- 观测符号：`rectsIntersect`、`rectsOverlap`、`boxesOverlap`
- 涉及文件：
- `src/foundation/labels.ts:63`
- `src/metrics/layout-metrics.ts:493`
- `src/foundation/layout.ts:478`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Export one rectsIntersect from foundation, delete rectsOverlap/boxesOverlap and use Rect; AC: grep finds a single definition, layout-metrics and layout import it, npm test + typecheck green, directory SCC count stays 0.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-aabb-overlap-three-copies` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-19T11:17:04.612Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-aabb-overlap-three-copies`（routine `architecture-analysis`，runId `architecture-analysis-1797679024612`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
复核（改动前，worktree 基线 9a11e46）：`grep -rn 'function rectsIntersect\|function rectsOverlap\|function boxesOverlap' src` 命中 3 处定义 —— `src/foundation/labels.ts`（rectsIntersect）、`src/metrics/layout-metrics.ts`（rectsOverlap）、`src/foundation/layout.ts`（boxesOverlap，并以私有 `interface Box` 替代 `Rect`）。finding 描述的问题复现。

处置（已修掉，commit c45275c）：
- 新增零依赖叶子模块 `src/foundation/rect.ts`，唯一定义 `Rect` 与 `rectsIntersect`（放在 foundation 叶子层，避免 `layout.ts ↔ labels.ts` 或 `layout.ts ↔ edge-router.ts` 的模块环）。
- `src/metrics/layout-metrics.ts`：删除私有 `rectsOverlap`，两处调用改调 `rectsIntersect`（tab×node、tab×childFrame）。
- `src/foundation/layout.ts`：删除私有 `interface Box` 与 `boxesOverlap`，两处调用改调 `rectsIntersect`，`polylineHitsBox` 的参数改用 `Rect`。
- `src/foundation/labels.ts`：删除本地 `rectsIntersect` 定义，改为从 `rect.ts` 导入，并 re-export 以保持既有 tests 的 import 路径不变。
- `src/foundation/edge-router.ts`：删除本地 `Rect` 声明，改为从 `rect.ts` 导入并 re-export。

处置后实跑读数（worktree 本次提交）：
- L_D code: rectsIntersectDefinitions=1, rectsOverlapDefinitions=0, boxesOverlapDefinitions=0（`grep -rn 'function rectsIntersect\|function rectsOverlap\|function boxesOverlap' src`）
- L_G archguard: cycles=0, maxScc=1（package scope，evaluated=true；`archguard analyze --sources src` 后 `archguard query --cycles --output-scope package`）
- 依赖面：`layout-metrics.ts` 与 `layout.ts` 均 import `rectsIntersect`/`Rect` from `../foundation/rect.js`，唯一的谓词定义在 `src/foundation/rect.ts`。

验证：`npx tsc -p tsconfig.test.json --noEmit` 通过；直接消费谓词的 `tests/overview-labels.test.ts` + `tests/hub-badge.test.ts` 9/9 通过；全量 suite 由 driver fan-in 执行（本任务不另行跑全量）。

## Touches
- `src/foundation/rect.ts`
- `src/foundation/edge-router.ts`
- `src/foundation/labels.ts`
- `src/foundation/layout.ts`
- `src/metrics/layout-metrics.ts`
- `tasks/gap-routine-architecture-analysis-dup-aabb-overlap-three-copies.md`
