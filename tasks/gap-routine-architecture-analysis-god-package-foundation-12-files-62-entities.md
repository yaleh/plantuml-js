---
id: gap-routine-architecture-analysis-god-package-foundation-12-files-62-entities
title: "architecture-analysis: Fresh archguard scope a1122863 (generatedAt
  2026-12-26T11:25:26Z, 200 entities / 834 relations, after HEAD 85aa0b7;
  staleness=fresh): the size-only god-packa"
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
Fresh archguard scope a1122863 (generatedAt 2026-12-26T11:25:26Z, 200 entities / 834 relations, after HEAD 85aa0b7; staleness=fresh): the size-only god-package call (minFanIn=0, minFanOut=0, minFiles=20, minEntities=50) flags exactly one package — src/foundation, 12 files / 62 entities, reason [tooManyEntities] (default call annotates fanIn 378 / fanOut 36); model.ts (6) + layers.ts (4) + relation-semantics.ts (3) = 13 entities form a self-contained cluster whose only imports are ./model.js, so extracting them adds only foundation→foundation/model edges and drops foundation to 9 files / 49 entities with no new SCC.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798283984183` · ts `2026-12-26T11:19:44.183Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|god-package-foundation-12-files-62-entities`
- 观测符号：`PlantUmlModel`、`PlantUmlPackage`、`RelationType`、`packageLayer`、`relationSemantics`
- 涉及文件：
- `src/foundation/model.ts:128`
- `src/foundation/layers.ts:13`
- `src/foundation/relation-semantics.ts:149`
- `src/foundation/layout.ts:8`
- `src/foundation/labels.ts:11`
- kind：`god-package`
- verdict：`confirmed`

## Requested action
Extract src/foundation/{model,layers,relation-semantics}.ts into src/foundation/model/ and update importers layout.ts / labels.ts; AC: re-run archguard size-only god-package query (foundation no longer flagged), archguard_detect_cycles --output-scope package still cycles=[] maxScc=1, npm run typecheck + vitest green. Do NOT split the geometry files (rect/segments/orthogonality/edge-router/bundling) away from layout.ts — that partition re-forms a foundation/geometry ⇄ foundation/placement SCC (verified).

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|god-package-foundation-12-files-62-entities` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-26T11:19:44.183Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `god-package-foundation-12-files-62-entities`（routine `architecture-analysis`，runId `architecture-analysis-1798283984183`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/foundation/model.ts`
- `src/foundation/layers.ts`
- `src/foundation/relation-semantics.ts`
- `src/foundation/layout.ts`
- `src/foundation/labels.ts`
- `tasks/gap-routine-architecture-analysis-god-package-foundation-12-files-62-entities.md`