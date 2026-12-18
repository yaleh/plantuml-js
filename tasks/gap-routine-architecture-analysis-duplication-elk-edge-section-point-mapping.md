---
id: gap-routine-architecture-analysis-duplication-elk-edge-section-point-mapping
title: "architecture-analysis: archguard duplicates group hash 4506d09f8062d301
  (80 tokens, 8 statements, 7 lines, savableLines=7) reports sectionPoints
  byte-identical at compound.ts:906-9"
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
archguard duplicates group hash 4506d09f8062d301 (80 tokens, 8 statements, 7 lines, savableLines=7) reports sectionPoints byte-identical at compound.ts:906-912 and elk-result.ts:97-103; both copies are live (compound.ts:888, elk-result.ts:86), and the enclosing ELK edge-section->Point mapping is a near-clone (elkEdgePoints:880-904 vs edgePoints:70-103) differing only in the default container id ('block' vs 'root'), residue of the completed elk.ts split.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1797592615081` · ts `2026-12-18T11:16:55.081Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|duplication-elk-edge-section-point-mapping`
- 观测符号：`sectionPoints`、`elkEdgePoints`、`edgePoints`、`straightEdge`
- 涉及文件：
- `src/layout/compound.ts:880`
- `src/layout/compound.ts:906`
- `src/layout/elk-result.ts:70`
- `src/layout/elk-result.ts:97`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Extract one shared layout module exposing sectionPoints/straightEdge/section-offset mapping parameterized by the default container id, and import it from both compound.ts and elk-result.ts.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|duplication-elk-edge-section-point-mapping` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-18T11:16:55.081Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `duplication-elk-edge-section-point-mapping`（routine `architecture-analysis`，runId `architecture-analysis-1797592615081`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## 处置与验证
- 处置：**已修复**。两份字节相同的 `sectionPoints` 副本、以及封闭的 edge-section→Point 映射近克隆（仅默认容器 id 不同）合并到新模块 `src/layout/edge-points.ts`，导出 `sectionPoints`、`straightEdge`、`edgeSectionPoints(..., defaultContainerId)`；`compound.ts` 传 `'block'`，`elk-result.ts` 传 `'root'`，调用方行为不变。
- archguard duplicates 复测（MCP `archguard_detect_duplicates`，scope `src (typescript)`，includeTests=false）：
  - 修复前（develop 源码树 0aa9086）：`totalGroups=1`，唯一 group `hash=4506d09f8062d301`，members `src/layout/compound.ts:906-912` 与 `src/layout/elk-result.ts:97-103` —— 与 finding 逐字一致。
  - 修复后（本任务 worktree）：`totalGroups=0`，scannedFiles=32，scannedFunctions=823。
- L_D code:doc docLines=0 codeLines=231 ratio=0.000 verdict=PASS（`phase-declare --ld-reading`，numstat = `git diff --numstat 0aa9086 0b2a0eb`）
  注：L_G 读数器的六个 scope 在本工作区均 `analyze exited 1`（NOT EVALUATED），故本轮以 L_D 作 ADR-007 读数。
- 类型检查：`npx tsc -p tsconfig.test.json` exit=0。
- 测试：新增 `tests/edge-points.test.ts` 7/7（默认容器参数化、容器偏移、重合点折叠、straightEdge 回退）；`tests/elk-modules.test.ts` 5/5；`tests/placement-strategy.test.ts` 5/5；`tests/layout-foundation.test.ts` 5/5（含 byte-identical 双渲染）。

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/layout/compound.ts`
- `src/layout/elk-result.ts`
- `src/layout/edge-points.ts`
- `tests/edge-points.test.ts`
- `tasks/gap-routine-architecture-analysis-duplication-elk-edge-section-point-mapping.md`
