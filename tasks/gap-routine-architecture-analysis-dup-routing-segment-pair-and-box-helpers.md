---
id: gap-routine-architecture-analysis-dup-routing-segment-pair-and-box-helpers
title: "architecture-analysis: One 6-file package carries two identical
  consecutive-vertex-pair decomposers (fanout-trunk.ts:317 segs /
  trunk-lanes.ts:44 segmentsOf), two segment-vs-inflat"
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
One 6-file package carries two identical consecutive-vertex-pair decomposers (fanout-trunk.ts:317 segs / trunk-lanes.ts:44 segmentsOf), two segment-vs-inflated-box predicates (trunk-lanes.ts:36 hitsBox with pad / lane-spread.ts:293 segmentHitsBox) and three polyline crossing-count loops; archguard_detect_duplicates reports 0 groups over 819 functions because these bodies are 1-3 statements or structurally dissimilar, so the instrument cannot see them.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798456818067` · ts `2026-12-28T11:20:18.067Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-routing-segment-pair-and-box-helpers`
- 观测符号：`segs`、`segmentsOf`、`hitsBox`、`segmentHitsBox`、`crossingTotal`、`crossingCount`、`crossingCounts`、`polylineCrossings`
- 涉及文件：
- `src/layout/routing/fanout-trunk.ts:317`
- `src/layout/routing/trunk-lanes.ts:44`
- `src/layout/routing/trunk-lanes.ts:36`
- `src/layout/routing/lane-spread.ts:293`
- `src/layout/routing/fanout-trunk.ts:161`
- `src/layout/routing/grid-router.ts:563`
- kind：`duplication`
- verdict：`confirmed-duplication`

## Requested action
Export segmentPairs(points) from src/layout/routing/segments.ts and segmentOverlapsRect(a,b,rect,pad) from src/foundation/edge-router.ts (preserving the current bbox+pad semantics, not segmentCrossesRect's interior test) and consume them in fanout-trunk/trunk-lanes/lane-spread/grid-router; AC: one definition each outside the leaf, npx vitest run green, tests/baseline-compare.test.ts unchanged with rendered sample SVG sha256 identical, archguard package/class cycles still [].

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-routing-segment-pair-and-box-helpers` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-28T11:20:18.067Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-routing-segment-pair-and-box-helpers`（routine `architecture-analysis`，runId `architecture-analysis-1798456818067`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
- 处置（走 Requested action）：`segmentPairs(points)` 单一定义在 `src/layout/routing/segments.ts`；`segmentOverlapsRect(a,b,rect,pad)` 单一定义在 `src/foundation/edge-router.ts`（保留 bbox+pad 语义，不采用 `segmentCrossesRect` 的内部穿越测试）。删除四处副本：fanout-trunk `segs`、trunk-lanes `segmentsOf`/`hitsBox`、lane-spread `segmentHitsBox`；fanout-trunk `clearOfNodes` 的内联 bbox 也改用共享谓词（第三份同谓词语义）。消费方：fanout-trunk / trunk-lanes / lane-spread / grid-router 全部 import 共享 helper（grid-router 的 consecutive-pair 循环改用 `segmentPairs`）。
- 单一定义复核：`grep -rn 'function segmentPairs\|function segmentOverlapsRect' src` 各 1 处；`grep -rn 'function segmentsOf\|function segs\|function hitsBox\|function segmentHitsBox' src` 无输出。
- 验证：`npm run typecheck`（`tsc -p tsconfig.test.json`）exit 0；`npx vitest run tests/segments.test.ts tests/trunk-lanes.test.ts tests/fanout-trunk.test.ts tests/grid-alignment.test.ts tests/grid-columns.test.ts tests/cross-package-routing.test.ts tests/gutter-routing.test.ts tests/baseline-compare.test.ts` 30/30 通过；`tests/baseline-compare.test.ts` 未被改动。
- 渲染不变：按 `scripts/samples.json` 逐个 sample 走同一 render pipeline（跳过运行时生成的 G ladder），在 base commit 478ea83 与任务分支各渲染一次，SVG sha256 全量比对 16/16 完全一致（s-class、s-architecture-manual、s-cli-utils-view、m-architecture、m-package、m-mermaid-view、m-types-view、l-plugins、xl-all-classes 及其 viz 变体）。
- archguard：`analyze --sources src --lang typescript` 后 `query --cycles` class=`[]`、package=`{evaluated:true, cycles:[], maxScc:1}`。
- 提交：`0fd05de routing: one segment-pair decomposer and one bbox/pad box predicate`。
- 预合并门：`git merge develop` 已并入 develop 的 task_write 提交（32849f3）；`registry-bare-filename-scan --check --root <worktree>` exit 1 是本仓库无 `plugin/scripts` universe、known-sample `supervisor-bus-identity.sh` 的 full-universe 假阳（同 clearance-constants 任务记载）；scoped `registry-bare-filename-scan --check-delta --root <worktree>` exit 3 = NOT-EVALUATED（"no plugin/scripts universe"），按契约即通过。`anti-drift-touches-check --task ... --worktree <worktree> --merge-target develop` exit 0（6 个改动文件全在 `## Touches`）。
- ADR-007（暗轴记录）：
- L_G archguard: package_cycles=0 class_cycles=0 maxScc=1
- L_D numstat: insertionLines=58 deletionLines=62

## Touches
- `src/layout/routing/fanout-trunk.ts`
- `src/layout/routing/trunk-lanes.ts`
- `src/layout/routing/lane-spread.ts`
- `src/layout/routing/grid-router.ts`
- `src/layout/routing/segments.ts`
- `src/foundation/edge-router.ts`
- `tasks/gap-routine-architecture-analysis-dup-routing-segment-pair-and-box-helpers.md`