import { describe, expect, it } from 'vitest';
import { buildTask } from '../engine/build';
import { num } from '../engine/format';
import { READY_TOPICS } from '.';

/** Текст без LaTeX-обгорток чисел: «112{,}5» → «112,5», «1\,125» → «1 125». */
function plain(s: string): string {
  return s.replace(/\u00a0/g, ' ').replace(/\{,\}/g, ',').replace(/\\,/g, ' ').replace(/−/g, '-');
}

/** Перше число у варіанті відповіді («900 грн» → «900»). */
function firstNumber(s: string): string | null {
  const m = plain(s).match(/-?\d[\d ]*(,\d+)?/);
  return m ? m[0].trim() : null;
}

/**
 * «Швидший шлях» має приводити до тієї самої відповіді, що й основний розв'язок:
 * правильне число мусить з'явитися в тексті прийому.
 */
describe('швидший шлях дає ту саму відповідь', () => {
  for (const topic of READY_TOPICS) {
    for (const proto of topic.prototypes) {
      it(proto.id, () => {
        for (let seed = 1; seed <= 300; seed++) {
          const t = buildTask(proto, seed);
          if (!t.shortcut) continue;
          expect(t.shortcut.length, `${proto.id} seed ${seed}: порожній прийом`).toBeGreaterThan(0);
          const text = plain(t.shortcut.join(' '));
          const answer = t.kind === 'short_answer' ? plain(num(t.value)) : firstNumber(t.options[t.correctIndex]);
          if (answer === null) continue;
          expect(text, `${proto.id} seed ${seed}: ${t.stem}`).toContain(answer);
        }
      });
    }
  }
});
