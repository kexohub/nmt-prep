import { describe, expect, it } from 'vitest';
import { buildTask } from '../engine/build';
import type { Figure, P } from '../engine/figure';
import { figurePoints } from '../engine/figure';
import { render } from '../ui/Figure';
import { READY_TOPICS } from '.';

/**
 * Перевіряємо відповіді задач «за графіком» незалежно від генератора: читаємо сам малюнок,
 * який бачить дитина, і рахуємо відповідь з нього.
 */
const protos = READY_TOPICS.flatMap((t) => t.prototypes);
const proto = (id: string) => protos.find((p) => p.id === id)!;
const SEEDS = 200;

/** Найдовша жирна лінія малюнка — сам графік. */
function mainLine(f: Figure): P[] {
  const lines = f.items.filter((it) => it.t === 'line' && it.bold && !it.dash) as { pts: P[] }[];
  return lines.sort((a, b) => b.pts.length - a.pts.length)[0].pts;
}
function at(pts: P[], x: number): number {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[xa, ya], [xb, yb]] = [pts[i], pts[i + 1]];
    if (x >= xa - 1e-9 && x <= xb + 1e-9) return ya + ((yb - ya) * (x - xa)) / (xb - xa);
  }
  return NaN;
}
const value = (t: ReturnType<typeof buildTask>) => (t.kind === 'short_answer' ? t.value : NaN);

describe('графіки: відповідь зчитується з малюнка', () => {
  it('m19-graph-read', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const t = buildTask(proto('m19-graph-read'), s);
      const pts = mainLine(t.figure!);
      expect(t.figure!.grid, `seed ${s}: графік має бути на клітинках`).toBeDefined();
      const ys = pts.map((p) => p[1]);
      const m = t.stem.match(/f\((-?\d+)\)/);
      if (m) expect(at(pts, Number(m[1])), `seed ${s}`).toBeCloseTo(value(t));
      else if (t.stem.includes('найбільше')) expect(Math.max(...ys)).toBe(value(t));
      else if (t.stem.includes('найменше')) expect(Math.min(...ys)).toBe(value(t));
      else {
        let zeros = ys.filter((y) => y === 0).length;
        for (let i = 0; i + 1 < ys.length; i++) if (ys[i] * ys[i + 1] < 0) zeros++;
        expect(zeros, `seed ${s}`).toBe(value(t));
      }
    }
  });

  it('m21-tangent-graph: відповідь — нахил дотичної', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const t = buildTask(proto('m21-tangent-graph'), s);
      const tan = t.figure!.items.find((it) => it.t === 'line' && !it.bold) as { pts: P[] };
      const [a, b] = [tan.pts[0], tan.pts[tan.pts.length - 1]];
      expect((b[1] - a[1]) / (b[0] - a[0]), `seed ${s}`).toBeCloseTo(value(t), 6);
      // Обидві позначені точки лежать у вершинах клітинок.
      const dots = t.figure!.items.filter((it) => it.t === 'dot') as { at: P }[];
      for (const d of dots) expect(Number.isInteger(d.at[0]) && Number.isInteger(d.at[1])).toBe(true);
      expect(t.figure!.grid).toBeDefined();
    }
  });

  it('m22-derivative-graph: екстремуми — там, де графік похідної перетинає вісь', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const t = buildTask(proto('m22-derivative-graph'), s);
      const pts = mainLine(t.figure!);
      expect(t.figure!.grid, `seed ${s}: графік має бути на клітинках`).toBeDefined();
      const plus2minus: number[] = [];
      const minus2plus: number[] = [];
      let last = 0;
      let lastX = 0;
      for (const [x, y] of pts) {
        const sg = Math.abs(y) < 1e-6 ? 0 : Math.sign(y);
        if (sg === 0) continue;
        if (last && sg !== last) (last > 0 ? plus2minus : minus2plus).push((x + lastX) / 2);
        last = sg;
        lastX = x;
      }
      if (t.stem.includes('Скільки')) expect(plus2minus.length + minus2plus.length, `seed ${s}`).toBe(value(t));
      else {
        const list = t.stem.includes('максимуму') ? plus2minus : minus2plus;
        expect(list.length, `seed ${s}`).toBe(1);
        expect(Math.abs(list[0] - value(t)), `seed ${s}`).toBeLessThan(0.1);
      }
    }
  });

  it('m23-integral-graph: інтеграл дорівнює площі під ламаною зі знаком', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const t = buildTask(proto('m23-integral-graph'), s);
      const pts = mainLine(t.figure!);
      expect(t.figure!.grid, `seed ${s}: графік має бути на клітинках`).toBeDefined();
      let area = 0;
      for (let i = 0; i + 1 < pts.length; i++) area += ((pts[i][1] + pts[i + 1][1]) / 2) * (pts[i + 1][0] - pts[i][0]);
      expect(area, `seed ${s}`).toBeCloseTo(value(t), 9);
    }
  });

  it('m19-graph-monotone: правильний проміжок — справді зростання (спадання), хибні — ні', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const t = buildTask(proto('m19-graph-monotone'), s);
      if (t.kind !== 'single_choice') throw new Error();
      const pts = mainLine(t.figure!);
      expect(t.figure!.grid, `seed ${s}: графік має бути на клітинках`).toBeDefined();
      const grows = t.stem.includes('зростає');
      const ok = (l: number, r: number) => {
        if (l < pts[0][0] || r > pts[pts.length - 1][0]) return false;
        for (let x = l; x < r; x += 0.25) if (grows ? at(pts, x + 0.25) <= at(pts, x) : at(pts, x + 0.25) >= at(pts, x)) return false;
        return true;
      };
      t.options.forEach((o, i) => {
        const [l, r] = o.match(/-?\d+/g)!.map(Number);
        expect(ok(l, r), `seed ${s}: ${o}`).toBe(i === t.correctIndex);
      });
    }
  });
});

describe('малюнки до розв\'язку', () => {
  for (const p of protos) {
    if (![1, 2, 3].some((s) => buildTask(p, s).solutionFigure)) continue;
    it(p.id, () => {
      for (let s = 1; s <= 100; s++) {
        const f = buildTask(p, s).solutionFigure;
        if (!f) continue;
        for (const q of figurePoints(f)) expect(Number.isFinite(q[0]) && Number.isFinite(q[1]), `seed ${s}`).toBe(true);
        expect(render(f), `seed ${s}`).not.toMatch(/NaN|Infinity|undefined/);
      }
    });
  }
});
