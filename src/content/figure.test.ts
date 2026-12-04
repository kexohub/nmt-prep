import { describe, expect, it } from 'vitest';
import { buildTask } from '../engine/build';
import { figurePoints } from '../engine/figure';
import { num } from '../engine/format';
import { render } from '../ui/Figure';
import { READY_TOPICS } from '.';

const plain = (s: string) => s.replace(/ /g, ' ').replace(/\{,\}/g, ',').replace(/\\,/g, ' ');

/** Малюнки коректні і не підказують відповідь: число з відповіді може бути на малюнку, лише якщо воно є і в умові. */
describe('малюнки до задач', () => {
  const withFigures = READY_TOPICS.flatMap((t) => t.prototypes).filter((p) => buildTask(p, 1).figure || buildTask(p, 2).figure || buildTask(p, 3).figure);

  it('є в задачах з геометрії', () => {
    expect(withFigures.length).toBeGreaterThanOrEqual(30);
  });

  for (const proto of withFigures) {
    it(proto.id, () => {
      for (let seed = 1; seed <= 150; seed++) {
        const t = buildTask(proto, seed);
        if (!t.figure) continue;
        for (const p of figurePoints(t.figure)) expect(Number.isFinite(p[0]) && Number.isFinite(p[1]), `${proto.id} seed ${seed}`).toBe(true);
        const svg = render(t.figure);
        expect(svg, `${proto.id} seed ${seed}`).not.toMatch(/NaN|Infinity|undefined/);
        const answer = t.kind === 'short_answer' ? num(t.value) : (plain(t.options[t.correctIndex]).match(/-?\d+(,\d+)?/)?.[0] ?? null);
        if (answer === null) continue;
        const labels = t.figure.items.flatMap((it) => (it.t === 'text' ? [it.s] : it.t === 'angle' && it.label ? [it.label] : []));
        const stem = plain(t.stem);
        for (const l of labels) {
          const nums = l.match(/-?\d+(,\d+)?/g) ?? [];
          for (const x of nums) {
            if (x === answer) expect(stem, `${proto.id} seed ${seed}: малюнок підказує відповідь ${answer} («${l}»)`).toContain(x);
          }
        }
      }
    });
  }
});
