---
id: gap-plantuml-alias-stereotype-parser
title: 解析 alias 后置 stereotype 并保留实体标识
status: ready
labels:
  - gap
  - defect
parent: null
children: []
extra:
  schema: execution
---
## Proposal

项目解析器当前只在实体声明行末识别 `as ID`。Architecture tab 输出的 `interface "GateEvent" as n58 <<interface>>` 使 alias 未被解析，后续关系中的 `n58` 被误建为隐式外部类，实体与可绘制关系数量因此偏离原图。扩展实体声明解析，兼容 alias 后置 stereotype，同时保留现有 alias 及旧顺序的解析行为；该修复针对输入模型正确性，不以布局调参代替。

<!-- dedup-ref -->相关但机制不同的已完成任务：`gap-plantuml-serializer` 覆盖 stereotype/alias 的序列化往返，`gap-converge-duplicated-definitions` 收敛 parser 词法定义；它们未覆盖 alias 后置 stereotype 的解析。

## AC

- [x] 新增解析器回归测试，分别解析 `interface "GateEvent" as n58 <<interface>>`、`interface "GateEvent" <<interface>> as n58` 与不带 stereotype 的现有 alias 形式；断言实体 id/name/kind 正确、引用 alias 的关系端点指向声明实体，且 `npx vitest run tests/parser-alias-stereotype.test.ts` 退出 0。
- [x] 将真实 Architecture-tab 原始 PlantUML 样例加入 `tests/fixtures/architecture-tab-alias-stereotype.puml`，不经 `parserSafePlantUml` 等预处理直接调用项目解析/渲染管线；测试断言 88 个声明实体、66 条关系、66 条绘制边，且 `external` 实体数与隐式端点诊断数均为 0。
- [x] `npm run typecheck && npx vitest run tests/parser-alias-stereotype.test.ts tests/serialize.test.ts` 退出 0，证明新语法兼容且现有 stereotype/alias 序列化行为未回归。

## DoD

真实 Architecture-tab 样例可直接通过项目公开解析和 ELK 渲染管线处理；alias 保持稳定，所有关系端点都落到声明实体，解析模型和最终布局各自保留 88 个实体及 66 条关系/边。相关自动化测试与类型检查通过，未依赖外部预处理修正输入。

## Touches

- src/parse/parser.ts
- tests/parser-alias-stereotype.test.ts
- tests/fixtures/architecture-tab-alias-stereotype.puml
- tasks/gap-plantuml-alias-stereotype-parser.md

## 验证记录

- AC1: `npx vitest run tests/parser-alias-stereotype.test.ts` → 4 passed，exit 0（三种声明形式 + 真实样例）。
- AC2: `tests/fixtures/architecture-tab-alias-stereotype.puml` 为 Architecture-tab 原始输出逐字节副本（sha256 `8113c5c4f0a0d0610725f6f56051cce774d97317e4861f6fe994432fce5f7706`），未经 `parserSafePlantUml` 预处理；`parseWithDiagnostics` → entities=88、relations=66、external=0、diagnostics=0；`renderDetailed` → layout.nodes=88、layout.edges=66。
- AC3: `npm run typecheck && npx vitest run tests/parser-alias-stereotype.test.ts tests/serialize.test.ts` → typecheck exit 0，20 tests passed，exit 0。
- 该轴仍暗,理由:本任务只改实体声明词法（src/parse/parser.ts）并新增回归测试与固定样例，未新增或移动模块、未增删包间依赖边，L_D/L_G 无本任务可归因的结构读数。
