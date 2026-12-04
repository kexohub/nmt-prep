import { describe, expect, it } from 'vitest';
import { READY_TOPICS } from './index';

describe('малюнки в конспектах геометрії', () => {
  const geo = READY_TOPICS.filter((t) => Number(t.id.slice(1)) >= 26 && Number(t.id.slice(1)) <= 34);
  it('кожна тема 26–34 має малюнки в конспекті', () => {
    for (const t of geo) expect((t.notes ?? []).some((n) => n.items.some((i) => i.figure)), t.id).toBe(true);
  });
  it('у конспекті немає «?»: усі числа з прикладу підписані', () => {
    for (const t of geo)
      for (const n of t.notes ?? [])
        for (const i of n.items) {
          if (!i.figure) continue;
          const labels = i.figure.items.flatMap((it) => (it.t === 'text' ? [it.s] : it.t === 'angle' && it.label ? [it.label] : []));
          expect(labels.filter((s) => s.includes('?')), `${t.id} ${i.term}`).toEqual([]);
        }
  });
});
