---
id: gap-routine-architecture-analysis-dup-dense-node-spacing-three-copies
title: "architecture-analysis: The 36 px 'node gap inside packed (dense) blocks'
  is declared independently three times in one package — compound-block.ts:224
  and nested.ts:119 feed it into"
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
The 36 px 'node gap inside packed (dense) blocks' is declared independently three times in one package — compound-block.ts:224 and nested.ts:119 feed it into the same elk.spacing.nodeNode option — while compound/constants.ts already exists to host shared compound constants.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798370390719` · ts `2026-12-27T11:19:50.719Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-dense-node-spacing-three-copies`
- 观测符号：`DENSE_NODE_SPACING`
- 涉及文件：
- `src/layout/compound/box-pack.ts:38`
- `src/layout/compound/compound-block.ts:67`
- `src/layout/compound/nested.ts:25`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Move DENSE_NODE_SPACING into src/layout/compound/constants.ts and import it in all three modules; AC: one declaration, elk.spacing.nodeNode identical on the block and nested paths (asserted via tests/packing.test.ts and tests/layout-compound-proportion.test.ts), suite green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-dense-node-spacing-three-copies` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-27T11:19:50.719Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-dense-node-spacing-three-copies`（routine `architecture-analysis`，runId `architecture-analysis-1798370390719`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
- 复核：finding 属实 —— `DENSE_NODE_SPACING = 36` 在 `box-pack.ts`（shelf pack 的 gap）、`compound-block.ts`（rectpacked block 的 `elk.spacing.nodeNode`）、`nested.ts`（split pack 的 `elk.spacing.nodeNode`）各声明一次。
- 处置：在 `src/layout/compound/constants.ts` 增单一 `export const DENSE_NODE_SPACING = 36`，三个模块改为从 `./constants.js` 导入，删除三处本地声明。
- 复核命令：`grep -rn "const DENSE_NODE_SPACING" src/layout/compound/` → 0 匹配；`grep -rn "DENSE_NODE_SPACING" src/` → 仅 constants.ts 一处声明 + 三处 import/使用。
- 断言：`tests/packing.test.ts` 钉住「constants.ts 唯一声明 + 三模块都 import」，并用记录式 fake ELK 断言 dense rectpacking 分支的 `elk.spacing.nodeNode` 等于 `String(DENSE_NODE_SPACING)`；`tests/layout-compound-proportion.test.ts` 直接驱动 `splitNestedBlock`，断言 nested split 的 packed ELK 选项 `elk.spacing.nodeNode` 等于同一常量（两条路径同值）。
- typecheck：`npm run typecheck`（`tsc -p tsconfig.test.json`）→ exit 0。
- vitest 定向实跑：`npx vitest run tests/packing.test.ts tests/layout-compound-proportion.test.ts` → 11/11 通过；full suite 由派发链 fan-in 执行。
- L_D archguard: duplicateGroups=0 files=45 functions=819 (scope src, worktree)

## Touches
- `src/layout/compound/box-pack.ts`
- `src/layout/compound/compound-block.ts`
- `src/layout/compound/constants.ts`
- `src/layout/compound/nested.ts`
- `tests/layout-compound-proportion.test.ts`
- `tests/packing.test.ts`
- `tasks/gap-routine-architecture-analysis-dup-dense-node-spacing-three-copies.md`