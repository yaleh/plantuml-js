---
id: gap-routine-architecture-analysis-dup-package-prefix-two-declarations
title: "architecture-analysis: The package-id prefix 'pkg::' is declared twice
  as a public constant; compound/* node keys are built from the constants.ts
  copy while elk-result.ts:45 parses"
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
The package-id prefix 'pkg::' is declared twice as a public constant; compound/* node keys are built from the constants.ts copy while elk-result.ts:45 parses ids with the elk-graph.ts copy, so changing either literal silently stops package frames from mapping back to packages.

载体记录（逐字来源）：`.quay/routine-findings.jsonl` · routine `architecture-analysis` · probe `architecture-analysis` · runId `architecture-analysis-1798370390719` · ts `2026-12-27T11:19:50.719Z`。

该 finding 由例程的机械通道产出，本任务由**同一条通道**依赖 `plugin/scripts/routine-file-gate.ts` 的三道闸
（quality / dedup / rate）机械立案 —— ⛔ 不是由人转抄，也不是由探针自行执行。

- concept_key：`architecture-analysis|dup-package-prefix-two-declarations`
- 观测符号：`PACKAGE_PREFIX`
- 涉及文件：
- `src/layout/graph/elk-graph.ts:12`
- `src/layout/compound/constants.ts:4`
- `src/layout/elk/elk-result.ts:45`
- kind：`duplication`
- verdict：`confirmed`

## Requested action
Declare PACKAGE_PREFIX once in a foundation leaf (e.g. src/foundation/model/model.ts) and have graph/elk-graph and compound/constants import/re-export it; AC: exactly one 'pkg::' literal in src, archguard package+class cycles stay 0, tests/package.test.ts and layout suites green.

## Effect Prediction
- metric: concept_recurs_after_merge
- expected: false
- statement: 修复后 `architecture-analysis|dup-package-prefix-two-declarations` 不再以同一 concept_key 复发（同 routine + concept_key 的后续记录数应为 0）
- recorded_at: 2026-12-27T11:19:50.719Z

## AC
- [x] `.quay/routine-findings.jsonl` 中 finding `dup-package-prefix-two-declarations`（routine `architecture-analysis`，runId `architecture-analysis-1798370390719`）所描述的问题被复核并处置
- [x] 处置结论可核：要么修掉，要么写明「已有机制在管、失败在哪一步」，⛔ 不以「已注意到」结案

## DoD
- [x] 上面的判据实跑通过
- [x] ⛔ 探针只立案不执行：本任务若需要跑产出者/修复，由派发链执行，⛔ 不由例程代跑

## 验证记录
- 复核：finding 属实 —— `src/layout/graph/elk-graph.ts:12` 与 `src/layout/compound/constants.ts:4` 各自 `export const PACKAGE_PREFIX = 'pkg::';`；compound/* 从 `constants.ts` 取键前缀，`src/layout/elk/elk-result.ts:45` 经 `../graph/elk-graph.js` 取同一常量，改任一字面量都会让包框无法映射回包。
- 处置：在 `src/foundation/layout.ts`（LayoutEngine 契约叶，两个 layout 实现共同下依赖的 foundation 叶）单点声明 `PACKAGE_PREFIX = 'pkg::'`；`src/layout/compound/constants.ts` 与 `src/layout/graph/elk-graph.ts` 改为 re-export 该单一声明，保留各自原有 import 面（`elk-result.ts` 无需改动）；未新增 layout/graph → layout/compound 反向依赖边。
- 判据实跑（提交 `e58ce1f` 上）：
  - `grep -rn "'pkg::'\|\"pkg::\"" src/ --include='*.ts'` → 1 处（`src/foundation/layout.ts:61`）；`grep -rn "export const PACKAGE_PREFIX" src/ --include='*.ts'` → 1 处。
  - `npm run typecheck`（`tsc -p tsconfig.test.json`）→ exit 0。
  - `npx vitest run tests/package.test.ts tests/package-*.test.ts tests/layout-*.test.ts tests/elk-*.test.ts` → 10 files / 65 tests passed（含 `tests/package.test.ts`、全部 layout 套件与 elk 套件）。
  - archguard（scope `src`，`evaluated=true`，HEAD `e58ce1f`）：package cycles `[]`、class cycles `[]`、maxScc=1。
  - anti-drift：`--worktree <wt> --merge-target develop` → `ANTI-DRIFT OK ... 3 actual file(s), all within declared Touches`。
  - registry-bare-filename-scan：`--check` exit 1 仅为 known-sample 基线红（pristine develop 同 exit 1，本仓无 `plugin/`）；`--check-delta` → exit 3 not-evaluated；`--scan` → `0 script(s) referenced by bare filename`，exit 0。
  - `worker-driver --verify-run` → `no-scoped-command-declared` / not-evaluated（本项目未声明 scoped gate）；full suite 由派发链 fan-in 执行。
- L_D archguard: pkg_literal_declarations_in_src=1 baseline=2 (scope src)
- L_G archguard: package_cycles=0 class_cycles=0 maxScc=1 (scope src, evaluated=true)
- DoD 第 2 条：修复由派发链 worker 执行，例程只负责立案；未由探针代跑。

## Touches
- `src/foundation/layout.ts`
- `src/layout/graph/elk-graph.ts`
- `src/layout/compound/constants.ts`
- `src/layout/elk/elk-result.ts`
- `tasks/gap-routine-architecture-analysis-dup-package-prefix-two-declarations.md`