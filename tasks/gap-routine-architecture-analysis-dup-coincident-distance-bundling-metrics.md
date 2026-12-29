---
id: gap-routine-architecture-analysis-dup-coincident-distance-bundling-metrics
title: "architecture-analysis: The 0.5 'segments closer than this are one drawn
  line' threshold is declared privately twice in two packages — bundling.ts:27
  (used at :83 to decide two para"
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
The 0.5 'segments closer than this are one drawn line' threshold is declared privately twice in two packages — bundling.ts:27 (used at :83 to decide two parallel segments are one comb) and layout-metrics.ts:780 (used at :565 by isCoincident) — so the pass that merges trunks and the metric that counts its leftovers ('Count of the combs findParallelBundles finds') can drift to different notions of a merged line; this is the same finding the 2026-12-28 round confirmed but could not file (rejected on the per-window rate cap) and no task exists for it.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798543221214` · ts `2026-12-29T11:20:21.214Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-coincident-distance-bundling-metrics`
- 观测符号：`COINCIDENT_DISTANCE`、`findParallelBundles`、`isCoincident`
- 涉及文件：
- `src/foundation/bundling.ts:27`
- `src/metrics/layout-metrics.ts:780`
- `src/metrics/layout-metrics.ts:565`
- `src/foundation/bundling.ts:83`
- kind：`duplication`
- verdict：`confirmed-duplication`

## Requested action
Export COINCIDENT_DISTANCE from src/foundation/segments.ts (leaf both packages already import) and import it in bundling.ts and layout-metrics.ts; AC: exactly one `COINCIDENT_DISTANCE = 0.5` declaration in src/, tests/bundling.test.ts and tests/layout-metrics.test.ts green, rendered metrics baseline unchanged.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-coincident-distance-bundling-metrics` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-29T11:20:21.214Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-coincident-distance-bundling-metrics`（routine `architecture-analysis`，runId `architecture-analysis-1798543221214`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
处置结论：**已修掉**（hoist，不是「已有机制在管」）。`COINCIDENT_DISTANCE` 现在只有一处声明，位于 `src/foundation/segments.ts`（两个包本来就 import 的 foundation 叶子）；`src/foundation/bundling.ts` 与 `src/metrics/layout-metrics.ts` 改为从该叶子 import，两处私有 `const COINCIDENT_DISTANCE = 0.5` 已删除。值仍为 `0.5`，语义未变。

- 分支：`task/gap-routine-architecture-analysis-dup-coincident-distance-bundling-metrics`，实现提交 `13bed7b`。
- 唯一声明核查：`grep -rhoE "COINCIDENT_DISTANCE\s*=\s*[0-9.]+" src/ | sort | uniq -c` ⇒ `1  COINCIDENT_DISTANCE = 0.5`；引用点 3 处（segments 导出 + bundling / layout-metrics 导入使用）。
- `npx vitest run tests/bundling.test.ts tests/layout-metrics.test.ts` ⇒ `Test Files 2 passed (2)`，`Tests 36 passed (36)`。
- `npm run typecheck` ⇒ exit 0（`tsc -p tsconfig.test.json` 无输出）。
- `node scripts/render-samples.mjs --manifest --compare --ignore-timing` ⇒ `no regressions vs metrics.baseline.json`、`all sample thresholds satisfied`（22 records；compare 覆盖 15 条 elk 记录）；`rendered/metrics.baseline.json` 提交前后未改动。逐字段核对：与巧合阈值直接相关的 `parallelBundleCount` 与 `overlappingEdgeLength` 在全部 15 条 elk 记录上与基线完全相同；差异仅出现在 `xl-all-classes` / `g-200` / `g-400` 的 width/height 派生量（areaUtilization、aspectRatio、maxEmptyBlockRatio），在 `--compare` 声明的容差内，且该常量不参与节点/边坐标生成。
- archguard（scope `src`，45 files / 816 functions）：`duplicateGroups=0`；`package_cycles=0, maxScc=1`。
- `worker-driver --verify-run` ⇒ `classification=not-evaluated`，`reason=no-scoped-command-declared`（本 workspace 未声明 scoped 门）；`--verify-rerun` ⇒ `verify-state-missing`（无可重跑文件）。
- `registry-bare-filename-scan --check`：本 workspace 无 `plugin/scripts` universe（`plugin/` 目录不存在），脚本以 `known-sample supervisor-bus-identity.sh not found by scan` exit 1；在**未改动的 develop 主检出**上同样 exit 1（同一行输出），属本仓库结构性 not-applicable，⛔ 与本次改动无关、也不在 Touches 内，无法在本任务内修复。

ADR-007 dark-axis 读数（scope `src`，worktree，archguard analyze 后）：
- L_D archguard: duplicateGroups=0 files=45 functions=816 (scope src, worktree)
- L_G archguard: packageCycles=0 maxScc=1 (scope src, worktree)

## Touches
- `src/foundation/segments.ts`
- `src/foundation/bundling.ts`
- `src/metrics/layout-metrics.ts`
- `tasks/gap-routine-architecture-analysis-dup-coincident-distance-bundling-metrics.md`