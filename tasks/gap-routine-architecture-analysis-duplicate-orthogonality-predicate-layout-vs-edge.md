---
id: gap-routine-architecture-analysis-duplicate-orthogonality-predicate-layout-vs-edge
title: "architecture-analysis: Same predicate implemented twice with the same
  0.01 epsilon: isOrthogonal(points) returns false iff any run has |dx|>0.01 &&
  |dy|>0.01, and countNonOrthogona"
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
Same predicate implemented twice with the same 0.01 epsilon: isOrthogonal(points) returns false iff any run has |dx|>0.01 && |dy|>0.01, and countNonOrthogonalSegments(points) counts a segment iff NOT((|dx|>0.01 && |dy|<=0.01) || (|dy|>0.01 && |dx|<=0.01)) — so isOrthogonal(p) === (countNonOrthogonalSegments(p) === 0); the repo already paid for exactly this drift class once (axisSegments/segmentsCross tolerance split fixed in 52b1211, now single-sourced in src/foundation/segments.ts). It is a cycle-constrained duplicate: src/foundation/edge-router.ts:8 imports Point/EdgeLayout/NodeLayout from src/foundation/layout.ts, so the naive fix (layout.ts importing edge-router.ts) closes a layout⇄edge-router file cycle.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798197568645` · ts `2026-12-25T11:19:28.645Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|duplicate-orthogonality-predicate-layout-vs-edge-router`
- 观测符号：`isOrthogonal`、`countNonOrthogonalSegments`
- 涉及文件：
- `src/foundation/layout.ts:469`
- `src/foundation/layout.ts:12`
- `src/foundation/edge-router.ts:98`
- `src/foundation/edge-router.ts:8`
- kind：`duplication`
- verdict：`confirmed-duplicate-with-tolerance-drift-risk`

## Requested action
extract: move interface Point (src/foundation/layout.ts:12) into the existing leaf src/foundation/rect.ts (re-export from layout.ts for compatibility), then host one shared isOrthogonal/countNonOrthogonalSegments pair in a leaf that imports only rect.ts, and have layout.ts and edge-router.ts both call it; AC = predicate equivalence over the existing polyline corpus plus directory-cycle test stays green (node --test of the cycle guard / archguard-runner readDirectoryCycleReading returns 0).

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|duplicate-orthogonality-predicate-layout-vs-edge-router` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-25T11:19:28.645Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `duplicate-orthogonality-predicate-layout-vs-edge-router`（routine `architecture-analysis`，runId `architecture-analysis-1798197568645`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/foundation/layout.ts`
- `src/foundation/edge-router.ts`
- `src/foundation/rect.ts`
- `src/foundation/orthogonality.ts` (new)
- `tests/orthogonality.test.ts` (new)
- `tasks/gap-routine-architecture-analysis-duplicate-orthogonality-predicate-layout-vs-edge.md`

## Evidence

处置：**已修**（不是「已有机制在管」）。commit `d9ddd53` on `task/gap-routine-architecture-analysis-duplicate-orthogonality-predicate-layout-vs-edge`。

- 单一来源：`Point` 迁入既有叶子 `src/foundation/rect.ts`（`layout.ts` 重新导出 `export type { Point }`，导入面不变）；新增 `src/foundation/orthogonality.ts` 只 `import type { Point } from './rect.js'`，持有唯一的 `ORTHOGONAL_EPSILON=0.01`、`isOrthogonalSegment`、`countNonOrthogonalSegments`，且 `isOrthogonal(points)` 就是 `countNonOrthogonalSegments(points) === 0`。`layout.ts` 与 `edge-router.ts` 都 import 它；`edge-router.ts` 继续 `export { countNonOrthogonalSegments }`（同一函数引用，非副本），`layout-metrics.ts` 与既有测试的导入路径不变。
- 无环：`layout.ts → orthogonality.ts → rect.ts` 单向；没有新增 `layout.ts → edge-router.ts` 边，故不闭合 layout⇄edge-router 文件环。
- 谓词等价（路由语料 A/B）：5 个 routed fixture（archguard-class / archguard-package / archguard-architecture / archguard-architecture-manual / architecture-tab-alias-stereotype）共 229 edges / 899 segments。旧实现逐字取自 `git show HEAD:src/foundation/layout.ts` 与 `.../edge-router.ts`（脚本内对 HEAD 文本断言来源成立）；新旧对比：`isOrthogonal` 分歧 0，`countNonOrthogonalSegments` 分歧 0，`isOrthogonal(p) === (count===0)` 违反 0，both-small（退化段）段数 0。`edge-router` re-export 与 `orthogonality` 导出为同一函数引用（identity=true）。
- 行为保持：同一语料上旧 dist（git archive develop 构建）与新 dist 渲染的 5 个 SVG 逐字节相同：
  - archguard-class.svg c4fdcca4696ddadca0fcec6f543b0a98349afaabec2667f1c9787fe18b68da96
  - archguard-package.svg 03189bf70e122f924f83f12f9b4443b1a6cc9b9c70132f54b16d4fce8cfb0060
  - archguard-architecture.svg 2017c2c3c4e57b9f5b235808ee2ba1e65441bcc9d955fbb7b945bfc529c362c9
  - archguard-architecture-manual.svg 83d4ac560eea1100ed10f980c903d2ad41db01fd1e4ee973eb64de1b2e7ee296
  - architecture-tab-alias-stereotype.svg 6694bc068f863115b678cc919446820448a557f114398c73de8f96c8c8d91339
- 类型/测试：`npx tsc -p tsconfig.test.json` exit 0；`npx vitest run tests/orthogonality.test.ts tests/relations.test.ts tests/layout-metrics.test.ts tests/cross-package-routing.test.ts tests/segments.test.ts` → 5 files / 54 tests passed（新增 `tests/orthogonality.test.ts` 5 tests，钉住 0.01 两侧边界、退化段、每段计数=拒绝段数、以及 edge-router re-export 同一引用）。
- 迭代验证读数（d9ddd53）：`--verify-run` → `classification=not-evaluated, reason=no-scoped-command-declared`（本仓未声明 scoped 门，全量 suite 归机械 fan-in）；`--verify-rerun` → `state=not-evaluated, reason=verify-state-missing`（must-fix 为空）。
- 复发读数：`0.01` 的谓词实现只剩 `src/foundation/orthogonality.ts` 一处；两处旧副本（layout.ts 的私有 `isOrthogonal`、edge-router.ts 的 `countNonOrthogonalSegments`）已删除。
- L_G archguard: cycles=0, maxScc=1
- 读数细节：ArchGuard `sources=["src"]` lang=typescript，outputScope=package `{evaluated:true, cycles:[], maxScc:1}`；outputScope=class `[]`。