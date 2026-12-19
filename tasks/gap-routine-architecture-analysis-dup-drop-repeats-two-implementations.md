---
id: gap-routine-architecture-analysis-dup-drop-repeats-two-implementations
title: "architecture-analysis: Two private implementations of the same
  zero-length-segment filter with 1e-6 tolerance in the same routing package;
  both are unexported 3-5 line helpers, so "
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
Two private implementations of the same zero-length-segment filter with 1e-6 tolerance in the same routing package; both are unexported 3-5 line helpers, so archguard's >=6-statement/>=50-token scan cannot see them.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797679024612` · ts `2026-12-19T11:17:04.612Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-drop-repeats-two-implementations`
- 观测符号：`dropRepeats`
- 涉及文件：
- `src/layout/routing/lane-spread.ts:61`
- `src/layout/routing/fanout-trunk.ts:389`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Extract one dropRepeats into src/layout/routing/segments.ts and import it from both; AC: one definition, identical output on a fixture with consecutive duplicate points, npm test green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-drop-repeats-two-implementations` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-19T11:17:04.612Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-drop-repeats-two-implementations`（routine `architecture-analysis`，runId `architecture-analysis-1797679024612`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
复核（改动前，worktree 基线 7d7dab2）：`grep -rn 'function dropRepeats' src` 命中 2 处私有定义 —— `src/layout/routing/lane-spread.ts:61`（copy + 全重合保底）与 `src/layout/routing/fanout-trunk.ts:389`（filter，返回原对象引用），同为 `Math.abs(...) > 1e-6` 逐轴判定。finding 描述的问题复现。

处置（已修掉，commit c64cc4d）：
- 新增同包叶子模块 `src/layout/routing/segments.ts`，唯一定义并导出 `dropRepeats(points)`，取两实现的并集语义：逐轴 1e-6 容差、逐点 `{...p}` 拷贝（两个 pass 都会原地改写 polylines），以及「全重合折线不塌成单点」的保底。
- `src/layout/routing/lane-spread.ts`：删除私有 `dropRepeats`，改 `import { dropRepeats } from './segments.js'`。
- `src/layout/routing/fanout-trunk.ts`：删除私有 `dropRepeats`，改 `import { dropRepeats } from './segments.js'`。
- 新增 `tests/segments.test.ts`：连续重复点 fixture（去重后形状不变）、1e-6 容差边界、拷贝而非别名、全重合折线保底，共 4 例。

处置后实跑读数（worktree 本次提交）：
- L_D code: dropRepeatsDefinitions=1, importSites=2（`grep -rn 'function dropRepeats' src` ⇒ 仅 `src/layout/routing/segments.ts:19`；`grep -rn "from './segments.js'" src` ⇒ lane-spread.ts:12、fanout-trunk.ts:19）
- 验证：`npm run typecheck`（`tsc -p tsconfig.test.json`）通过；`npx vitest run tests/segments.test.ts tests/fanout-trunk.test.ts tests/trunk-lanes.test.ts` 12/12 通过（segments 4、fanout-trunk 5、trunk-lanes 3）。全量 suite 由 driver 机械 fan-in 执行（本 worker 不另行跑全量）。

## Touches
- `src/layout/routing/segments.ts`
- `src/layout/routing/lane-spread.ts`
- `src/layout/routing/fanout-trunk.ts`
- `tests/segments.test.ts`
- `tasks/gap-routine-architecture-analysis-dup-drop-repeats-two-implementations.md`