import { describe, expect, it } from 'vitest';
import { figurePoints } from '../engine/figure';
import { render } from '../ui/Figure';
import { READY_TOPICS } from './index';

describe('малюнки в конспектах', () => {
  const figs = READY_TOPICS.flatMap((t) =>
    (t.notes ?? []).flatMap((n) => [
      ...(n.figure ? [{ id: `${t.id} ${n.title}`, f: n.figure }] : []),
      ...n.items.flatMap((i) => (i.figure ? [{ id: `${t.id} ${i.term}`, f: i.figure }] : [])),
    ]),
  );

  it('є в темах про проміжки, модуль, нерівності і функції', () => {
    for (const id of ['m02', 'm09', 'm10', 'm12', 'm13', 'm15', 'm16', 'm19', 'm20', 'm22', 'm23']) expect(figs.some((x) => x.id.startsWith(id + ' ')), id).toBe(true);
  });

  it('малюються без помилок', () => {
    for (const { id, f } of figs) {
      for (const p of figurePoints(f)) expect(Number.isFinite(p[0]) && Number.isFinite(p[1]), id).toBe(true);
      expect(render(f), id).not.toMatch(/NaN|Infinity|undefined/);
    }
  });

  it('проміжки заштриховані', () => {
    const intervals = figs.find((x) => x.id.startsWith('m02 Перетин'))!;
    const svg = render(intervals.f);
    expect(svg).toMatch(/url\(#f\d+h1\)/);
    expect(svg).toMatch(/url\(#f\d+h2\)/);
  });
});
