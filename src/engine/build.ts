import { createRng } from './rng';
import type { Prototype, Task } from './types';

export const LETTERS = ['А', 'Б', 'В', 'Г', 'Д'] as const;

/**
 * Будує завдання з прототипу для заданого seed.
 * Для вибору відповіді: правильний варіант + 4 різні хибні, перемішані.
 * Якщо прототип дав замало хибних варіантів, пробуємо інший seed.
 */
export function buildTask(proto: Prototype, seed: number): Task {
  for (let attempt = 0; attempt < 50; attempt++) {
    const s = (seed + attempt * 7919) >>> 0;
    const rng = createRng(s);
    const d = proto.generate(rng);
    if (d.kind === 'short_answer') {
      return { kind: 'short_answer', prototypeId: proto.id, seed: s, stem: d.stem, value: d.value, unit: d.unit, steps: d.steps, shortcut: d.shortcut?.length ? d.shortcut : undefined, figure: d.figure, solutionFigure: d.solutionFigure, points: 2 };
    }
    const wrong = [...new Set(d.distractors)].filter((x) => x !== d.correct);
    if (wrong.length < 4) continue;
    const options = rng.shuffle([d.correct, ...rng.shuffle(wrong).slice(0, 4)]);
    return {
      kind: 'single_choice',
      prototypeId: proto.id,
      seed: s,
      stem: d.stem,
      options,
      correctIndex: options.indexOf(d.correct),
      steps: d.steps,
      shortcut: d.shortcut?.length ? d.shortcut : undefined,
      figure: d.figure,
      solutionFigure: d.solutionFigure,
      points: 1,
    };
  }
  throw new Error(`Прототип ${proto.id} не дає 4 різних хибних варіантів`);
}
