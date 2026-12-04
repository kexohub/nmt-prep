import { describe, expect, it } from 'vitest';
import { READY_TOPICS } from '../content';
import { buildTask } from './build';
import { isClose, num, parseAnswer } from './format';

const SEEDS = 1000;

describe('форматування', () => {
  it('українські числа', () => {
    expect(num(12100)).toBe('12 100');
    expect(num(1320)).toBe('1320');
    expect(num(0.5)).toBe('0,5');
    expect(num(-3.25)).toBe('−3,25');
  });
  it('розбір відповіді дитини', () => {
    expect(parseAnswer('12,5')).toBe(12.5);
    expect(parseAnswer(' 12.5 ')).toBe(12.5);
    expect(parseAnswer('−2,5')).toBe(-2.5);
    expect(parseAnswer('1 200')).toBe(1200);
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('')).toBeNull();
  });
});

for (const topic of READY_TOPICS) {
  describe(`тема ${topic.number}: ${topic.title}`, () => {
    for (const proto of topic.prototypes) {
      it(`${proto.id}: ${SEEDS} варіантів коректні`, () => {
        const seen = new Set<string>();
        for (let seed = 1; seed <= SEEDS; seed++) {
          const t = buildTask(proto, seed);
          const text = [t.stem, ...t.steps, ...(t.kind === 'single_choice' ? t.options : [])].join(' ');
          expect(text).not.toMatch(/NaN|Infinity|undefined/);
          if (t.kind === 'single_choice') {
            expect(t.options).toHaveLength(5);
            expect(new Set(t.options).size).toBe(5);
            expect(t.correctIndex).toBeGreaterThanOrEqual(0);
          } else {
            expect(Number.isFinite(t.value)).toBe(true);
            // На НМТ відповідь записують десятковим дробом: не більше 2 знаків після коми.
            expect(isClose(Math.round(t.value * 100) / 100, t.value)).toBe(true);
          }
          // Задача = умова + правильна відповідь (умова «Яка з функцій зростає?» одна, а варіанти різні).
          seen.add(t.stem + ' → ' + (t.kind === 'single_choice' ? t.options[t.correctIndex] : String(t.value)));
        }
        // Прототип має давати різноманітні задачі, а не одну й ту саму.
        expect(seen.size).toBeGreaterThanOrEqual(10);
      });
    }
  });
}
