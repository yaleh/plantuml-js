---
id: gap-routine-architecture-analysis-dup-routing-clearance-constants-divergent
title: "architecture-analysis: NODE_CLEARANCE is a private constant declared
  three times in one package with three values (fanout-trunk 4, trunk-lanes 10,
  lane-spread 12) under the identic"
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
NODE_CLEARANCE is a private constant declared three times in one package with three values (fanout-trunk 4, trunk-lanes 10, lane-spread 12) under the identical doc wording 'Clearance between a ... segment and an unrelated node box', and FRAME_CLEARANCE is 10 in lane-spread vs the exported 12 in grid-router; fanout-trunk.ts:30 is an orphaned copy of the NODE_CLEARANCE doc comment stranded above REROUTE_CROSSING_BUDGET.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798456818067` · ts `2026-12-28T11:20:18.067Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-routing-clearance-constants-divergent`
- 观测符号：`NODE_CLEARANCE`、`FRAME_CLEARANCE`
- 涉及文件：
- `src/layout/routing/fanout-trunk.ts:37`
- `src/layout/routing/trunk-lanes.ts:20`
- `src/layout/routing/lane-spread.ts:25`
- `src/layout/routing/lane-spread.ts:27`
- `src/layout/routing/grid-router.ts:55`
- `src/layout/routing/fanout-trunk.ts:30`
- kind：`duplication`
- verdict：`confirmed-duplication`

## Requested action
Put the shared clearance values in src/layout/routing/constants.ts (or rename each to its pass-specific meaning and value) and keep grid-router's exported FRAME_CLEARANCE as the single frame-clearance source; AC: one NODE_CLEARANCE per documented meaning, no orphaned doc comment, suite green and rendered sample SVG sha256 unchanged.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-routing-clearance-constants-divergent` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-28T11:20:18.067Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-routing-clearance-constants-divergent`（routine `architecture-analysis`，runId `architecture-analysis-1798456818067`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
- 处置（走 Requested action 的 rename 分支）：`NODE_CLEARANCE` 的三份同名声明按 pass 语义改名并有各自 doc —— `FANOUT_NODE_CLEARANCE = 4`（重画 fan-out 树时与无关节点框的间隙）、`Z_NODE_CLEARANCE = 10`（Z 车道与无关节点框的间隙）、`SPREAD_NODE_CLEARANCE = 12`（铺开车道与无关节点框的间隙）；fanout-trunk 里悬在 `REROUTE_CROSSING_BUDGET` 上方的孤儿 doc 注释归位到它自己的常量。
- 单一声明：lane-spread 不再自声明 `FRAME_CLEARANCE`，改为 `import { FRAME_CLEARANCE } from './grid-router.js'` 并派生 `SPREAD_FRAME_CLEARANCE = FRAME_CLEARANCE - 2`（保留该 pass 调好的 10px 硬阈值；改直用 12 会改动 7 个 sample 的 SVG，见下）。`src/layout/routing` 下 `FRAME_CLEARANCE` 只剩 grid-router 一处字面声明。
- 复核：`grep -rn '\bNODE_CLEARANCE\b' src` 无输出 ⇒ 无未改名的同名常量；grid-router 的 `FRAME_CLEARANCE` doc 明确标注为 single frame-clearance source。
- 验证：`npx tsc -p tsconfig.test.json` exit 0；routing 相关 `npx vitest run tests/trunk-lanes.test.ts tests/layout-metrics.test.ts tests/cross-package-routing.test.ts tests/gutter-routing.test.ts tests/hub-rail.test.ts tests/ports.test.ts` 44/44 通过。
- 渲染不变：按 `scripts/samples.json` 逐个 sample 走同一 render pipeline，改动前后 SVG sha256 全量比对 24/24 完全一致（含 m-mermaid-view、m-types-view、l-plugins、xl-all-classes、g-200、g-400）。
- 预合并门：`anti-drift-touches-check --task gap-routine-architecture-analysis-dup-routing-clearance-constants-divergent --worktree <worktree> --merge-target develop` exit 0（4 个改动文件全部在 `## Touches`）；`git merge develop` = Already up to date。`registry-bare-filename-scan --check --root <worktree>` exit 1 的原因是本仓库没有 `plugin/scripts` universe、known-sample `supervisor-bus-identity.sh` 在其 carrier `plugin/scripts/quay-deliver.ts` 中，扫描器对本仓库 not-applicable（本仓库无该扫描对象，非本仓库的 bare-pinned 脚本）。
- 提交：`0c7a984 routing: name per-pass clearance constants, single frame-clearance source`。
- ADR-007（暗轴记录）：
- L_D numstat: docLines=0 codeLines=62 ratio=0 verdict=PASS

## Touches
- `src/layout/routing/fanout-trunk.ts`
- `src/layout/routing/trunk-lanes.ts`
- `src/layout/routing/lane-spread.ts`
- `src/layout/routing/grid-router.ts`
- `tasks/gap-routine-architecture-analysis-dup-routing-clearance-constants-divergent.md`