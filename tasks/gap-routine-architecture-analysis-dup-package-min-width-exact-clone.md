---
id: gap-routine-architecture-analysis-dup-package-min-width-exact-clone
title: "architecture-analysis: Byte-identical exported packageMinWidth
  (measureTextWidth(name, PACKAGE_LABEL.fontSize) + PACKAGE_LABEL.tabPadding +
  20) in two sibling layout packages, both"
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
Byte-identical exported packageMinWidth (measureTextWidth(name, PACKAGE_LABEL.fontSize) + PACKAGE_LABEL.tabPadding + 20) in two sibling layout packages, both importing the same two foundation modules; introduced by the 2026-12-18 split 3c21751.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797679024612` · ts `2026-12-19T11:17:04.612Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-package-min-width-exact-clone`
- 观测符号：`packageMinWidth`
- 涉及文件：
- `src/layout/compound/box-pack.ts:42`
- `src/layout/graph/elk-graph.ts:22`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Move packageMinWidth into foundation/layout.ts (which already owns PACKAGE_LABEL) and import from both files; AC: one definition, both call sites import it, npm test + typecheck green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-package-min-width-exact-clone` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-19T11:17:04.612Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-package-min-width-exact-clone`（routine `architecture-analysis`，runId `architecture-analysis-1797679024612`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/layout/compound/box-pack.ts`
- `src/layout/graph/elk-graph.ts`
- `tasks/gap-routine-architecture-analysis-dup-package-min-width-exact-clone.md`