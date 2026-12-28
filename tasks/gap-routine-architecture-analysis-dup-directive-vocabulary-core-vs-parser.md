---
id: gap-routine-architecture-analysis-dup-directive-vocabulary-core-vs-parser
title: "architecture-analysis: The tolerated-directive vocabulary is spelled
  twice and already disagrees: the parser's skip regex covers 'end note'
  (parser.ts:184) while core's DIRECTIVE_R"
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
The tolerated-directive vocabulary is spelled twice and already disagrees: the parser's skip regex covers 'end note' (parser.ts:184) while core's DIRECTIVE_RE does not, so explain() classifies 'end note' as kind 'unknown', and core lists show/footer/header/together/page that the parser never skips.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798456818067` · ts `2026-12-28T11:20:18.067Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-directive-vocabulary-core-vs-parser`
- 观测符号：`DIRECTIVE_RE`、`classifyLine`
- 涉及文件：
- `src/core.ts:514`
- `src/parse/parser.ts:184`
- kind：`duplication`
- verdict：`confirmed-duplication`

## Requested action
Export one DIRECTIVE_PATTERN from src/parse and use it in both core.classifyLine and the parser skip check; AC: every directive in the shared table is classified kind 'directive' by explain() and skipped by the parser, with 'end note' and 'footer ...' covered in tests/api.test.ts and the suite green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-directive-vocabulary-core-vs-parser` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-28T11:20:18.067Z

## AC
- [ ] `.quay/routine-findings.jsonl` 中 finding `dup-directive-vocabulary-core-vs-parser`（routine `architecture-analysis`，runId `architecture-analysis-1798456818067`）所描述的问题被复核并处置
- [ ] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [ ] 上面的判据实跑通过
- [ ] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## Touches
- `src/core.ts`
- `src/parse/parser.ts`
- `tasks/gap-routine-architecture-analysis-dup-directive-vocabulary-core-vs-parser.md`