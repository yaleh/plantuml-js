import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

import { parseWithDiagnostics } from '../src/parse/parser.js';
import { renderDetailed, toPlantUml } from '../src/index.js';

const fixture = (name: string): string =>
  readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');

const DECLARATION_FORMS = [
  {
    label: 'alias before stereotype',
    declaration: 'interface "GateEvent" as n58 <<interface>>',
  },
  {
    label: 'alias after stereotype',
    declaration: 'interface "GateEvent" <<interface>> as n58',
  },
  {
    label: 'existing alias form without stereotype',
    declaration: 'interface "GateEvent" as n58',
  },
];

describe('entity alias with stereotype', () => {
  it.each(DECLARATION_FORMS)(
    'parses $label and resolves relation endpoints to the declared entity',
    ({ declaration }) => {
      const source = `@startuml\n${declaration}\nclass "Sink" as n1\nn58 ..> n1 : delivers\n@enduml`;
      const { model, diagnostics } = parseWithDiagnostics(source);

      expect(model.entities).toHaveLength(2);
      expect(model.entities.find((e) => e.id === 'n58')).toMatchObject({
        id: 'n58',
        name: 'GateEvent',
        kind: 'interface',
      });
      expect(model.entities.filter((e) => e.external)).toEqual([]);
      expect(model.relations).toHaveLength(1);
      expect(model.relations[0]).toMatchObject({
        source: 'n58',
        target: 'n1',
        type: 'dependency',
      });
      expect(diagnostics).toEqual([]);
    },
  );

  it('keeps the abstract kind through a serialize round-trip', () => {
    const source = [
      '@startuml',
      'abstract class "Base" as n7 <<entity>>',
      'class "Child" as n8',
      'n8 --|> n7',
      '@enduml',
    ].join('\n');
    const { model, diagnostics } = parseWithDiagnostics(source);
    expect(diagnostics).toEqual([]);
    expect(model.entities.find((e) => e.id === 'n7')).toMatchObject({
      id: 'n7',
      name: 'Base',
      kind: 'abstract',
    });

    const text = toPlantUml(model);
    expect(text).toMatch(/^abstract class "Base" as n7$/m);

    const reparsed = parseWithDiagnostics(text);
    expect(reparsed.diagnostics).toEqual([]);
    expect(reparsed.model.entities.find((e) => e.id === 'n7')).toMatchObject({
      id: 'n7',
      name: 'Base',
      kind: 'abstract',
    });
  });

  it('parses the real Architecture-tab sample without preprocessing', async () => {
    const puml = fixture('architecture-tab-alias-stereotype.puml');
    const { model, diagnostics } = parseWithDiagnostics(puml);

    expect(model.entities).toHaveLength(88);
    expect(model.relations).toHaveLength(66);
    expect(model.entities.filter((e) => e.external)).toEqual([]);
    expect(diagnostics).toEqual([]);

    const rendered = await renderDetailed(puml);
    expect(rendered.layout.nodes).toHaveLength(88);
    expect(rendered.layout.edges).toHaveLength(66);
    expect(rendered.svg).toContain('GateEvent');
  }, 60_000);
});
