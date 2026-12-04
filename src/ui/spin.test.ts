import { describe, expect, it } from 'vitest';
import { READY_TOPICS } from '../content/index';
import { spinBox, spinFrame, type SpinKind } from './spin';

const KINDS: SpinKind[] = ['cylinder', 'cone', 'sphere'];

describe('анімація тіл обертання', () => {
  it('кожен кадр — коректні числа в межах малюнка', () => {
    for (const k of KINDS) {
      const [x, y, w, h] = spinBox(k);
      for (let i = 0; i <= 40; i++) {
        const svg = spinFrame(k, (2 * Math.PI * i) / 40, i / 40);
        expect(svg, k).not.toMatch(/NaN|Infinity|undefined/);
        for (const m of svg.matchAll(/points="([^"]+)"/g))
          for (const p of m[1].split(' ')) {
            const [px, py] = p.split(',').map(Number);
            expect(px >= x && px <= x + w && py >= y && py <= y + h, `${k} ${p}`).toBe(true);
          }
      }
    }
  });
  it('слід росте з кутом, а на початку його немає', () => {
    for (const k of KINDS) {
      expect(spinFrame(k, 0, 0)).not.toContain('class="ghost"');
      expect(spinFrame(k, 0, 0)).not.toContain('class="rim"');
      expect((spinFrame(k, 2 * Math.PI, 1).match(/class="ghost"/g) ?? []).length).toBe(11);
    }
  });
  it('конспект теми 34 показує всі три анімації', () => {
    const spins = (READY_TOPICS.find((t) => t.id === 'm34')?.notes ?? []).flatMap((n) => n.items.map((i) => i.spin)).filter(Boolean);
    expect(spins).toEqual(KINDS);
  });
});
