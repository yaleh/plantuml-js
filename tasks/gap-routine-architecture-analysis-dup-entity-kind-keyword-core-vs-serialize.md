---
id: gap-routine-architecture-analysis-dup-entity-kind-keyword-core-vs-serialize
title: "architecture-analysis: archguard_detect_shape_smells (scope 349ed915,
  dispersionThreshold=3) flags EntityKind literal 'abstract' across 3 modules:
  the closed vocabulary is declared"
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
archguard_detect_shape_smells (scope 349ed915, dispersionThreshold=3) flags EntityKind literal 'abstract' across 3 modules: the closed vocabulary is declared once (model.ts:7) and produced by parser.ts:345, but the kind→PlantUML-keyword mapping `kind === 'abstract' ? 'abstract class' : kind` is written independently in core.classifyLine (:555) and serialize.entityKeyword (:170) — they agree today, but adding a kind silently drifts explain() from the round-trip writer (the same shape as the fixed DIRECTIVE_PATTERN divergence).

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798543221214` · ts `2026-12-29T11:20:21.214Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-entity-kind-keyword-core-vs-serialize`
- 观测符号：`classifyLine`、`entityKeyword`、`EntityKind`
- 涉及文件：
- `src/core.ts:555`
- `src/parse/serialize.ts:170`
- `src/foundation/model/model.ts:7`
- `src/parse/parser.ts:345`
- kind：`duplication`
- verdict：`instrument-flagged-duplication`

## Requested action
Export `entityKeyword(kind: EntityKind)` from src/foundation/model/model.ts and call it from parse/serialize.entityKeyword and core.classifyLine; AC: exactly one 'abstract class' derivation in src/, explain() and serialize round-trip covered in tests/api.test.ts + tests/parser-alias-stereotype.test.ts, suite green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-entity-kind-keyword-core-vs-serialize` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-29T11:20:21.214Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-entity-kind-keyword-core-vs-serialize`（routine `architecture-analysis`，runId `architecture-analysis-1798543221214`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
- 处置（复核结论）：已修掉。`src/foundation/model/model.ts` 导出 `entityKeyword(kind: EntityKind)`，关键字映射由 `Record<EntityKind, string>` 单点承载；`src/parse/serialize.ts` 的 `entityKeyword(entity)` 与 `src/core.ts` 的 `classifyLine` 都改为调用它。新增 `EntityKind` 时 `Record` 缺键会让 `tsc` 直接失败，因此不再存在「加 kind 后 explain() 与 serializer 静默漂移」的路径。`src/parse/parser.ts` 未改动：它派生的是 `kind`，不是关键字拼写，不在本 finding 的重复面内。
- 实跑：`npx vitest run tests/api.test.ts tests/parser-alias-stereotype.test.ts` → 2 files / 29 passed（新增 explain+parse+serialize 一致性用例与 abstract class 序列化往返用例）；`npm run typecheck` → clean。全量 suite 由机械 fan-in 执行，本会话不代跑。
- L_D entity-keyword-derivation: abstractClassDerivations=1 (scope=src, `grep -rn "abstract class" src` 仅命中 foundation/model/model.ts)

## Touches
- `src/core.ts`
- `src/parse/serialize.ts`
- `src/foundation/model/model.ts`
- `src/parse/parser.ts`
- `tests/api.test.ts`
- `tests/parser-alias-stereotype.test.ts`
- `tasks/gap-routine-architecture-analysis-dup-entity-kind-keyword-core-vs-serialize.md`
