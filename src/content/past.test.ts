import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { parseAnswer } from '../engine/format';
import { READY_TOPICS } from './index';
import { PAST_TASKS } from './math/past';

const tex = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);

describe('завдання НМТ минулих років', () => {
  const ids = new Set(READY_TOPICS.map((t) => t.id));
  it('унікальні джерела і відомі теми', () => {
    expect(new Set(PAST_TASKS.map((t) => t.src)).size).toBe(PAST_TASKS.length);
    for (const t of PAST_TASKS) expect(ids.has(t.topic), t.src).toBe(true);
  });
  it('рівно один формат відповіді і коректний ключ', () => {
    for (const t of PAST_TASKS) {
      const kinds = [t.options, t.match, t.answer].filter((x) => x !== undefined).length;
      expect(kinds, t.src).toBe(1);
      if (t.options) {
        expect(t.options.length, t.src).toBe(5);
        expect(t.key! >= 0 && t.key! < 5, t.src).toBe(true);
      }
      if (t.match) {
        expect(t.match.rows.length, t.src).toBe(t.match.key.length);
        for (const k of t.match.key) expect(k >= 0 && k < t.match.opts.length, t.src).toBe(true);
      }
      if (t.answer !== undefined) expect(parseAnswer(t.answer), t.src).not.toBeNull();
      expect(t.steps.length, t.src).toBeGreaterThan(0);
      if (t.solved !== undefined) expect(t.solved > 0 && t.solved <= 100, t.src).toBe(true);
    }
  });
  it('усі формули без помилок KaTeX', () => {
    for (const t of PAST_TASKS) {
      const all = [t.stem, ...(t.options ?? []), ...(t.match?.rows ?? []), ...(t.match?.opts ?? []), ...t.steps];
      for (const s of all) for (const f of tex(s)) expect(() => katex.renderToString(f, { throwOnError: true }), `${t.src}: ${f}`).not.toThrow();
    }
  });
});
