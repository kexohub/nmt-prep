import type { Figure } from './figure';
import type { Rng } from './rng';

/** Текст із формулами: звичайний текст, формули між $...$ (KaTeX). */
export type Rich = string;

/** Те, що прототип повертає для конкретних випадкових чисел. */
export type Draft =
  | {
      kind: 'single_choice';
      stem: Rich;
      /** Правильна відповідь як текст варіанта. */
      correct: Rich;
      /** Хибні варіанти, бажано — результати типових помилок. Рушій добере до 4 різних. */
      distractors: Rich[];
      steps: Rich[];
      /** Швидший шлях саме для цих чисел (лайфхак), якщо він є. */
      shortcut?: Rich[];
      /** Малюнок до умови. */
      figure?: Figure;
      /** Малюнок до розв'язку: показуємо лише після відповіді, тож він може містити відповідь. */
      solutionFigure?: Figure;
    }
  | {
      kind: 'short_answer';
      stem: Rich;
      /** Числова відповідь; на НМТ її записують десятковим дробом. */
      value: number;
      unit?: string;
      steps: Rich[];
      shortcut?: Rich[];
      figure?: Figure;
      solutionFigure?: Figure;
    };

export type Prototype = {
  id: string;
  topic: string;
  title: string;
  difficulty: 1 | 2 | 3;
  /** Формула або правило, яке показуємо на доопрацюванні. */
  rule: Rich;
  /** Яку типову помилку найчастіше роблять у цій задачі. */
  trap?: Rich;
  generate(rng: Rng): Draft;
};

/** Готове до показу завдання. */
export type Task =
  | {
      kind: 'single_choice';
      prototypeId: string;
      seed: number;
      stem: Rich;
      options: Rich[];
      correctIndex: number;
      steps: Rich[];
      shortcut?: Rich[];
      figure?: Figure;
      solutionFigure?: Figure;
      points: 1;
    }
  | {
      kind: 'short_answer';
      prototypeId: string;
      seed: number;
      stem: Rich;
      value: number;
      unit?: string;
      steps: Rich[];
      shortcut?: Rich[];
      figure?: Figure;
      solutionFigure?: Figure;
      points: 2;
    };

export type Topic = {
  id: string;
  subject: 'math';
  number: number;
  title: string;
  /** Конспект: розділи зі списками «термін — пояснення — приклад». */
  notes?: Note[];
  /** Ключові формули теми. */
  formulas: { name: string; tex: string }[];
  prototypes: Prototype[];
  /** Лайфхаки теми: як порахувати швидше і з меншим ризиком помилки. */
  tricks?: Trick[];
};

/** Розділ конспекту, напр. «Ознаки подільності». */
export type Note = {
  title: Rich;
  /** Малюнок до всього розділу (під заголовком). */
  figure?: Figure;
  /** figure — малюнок до пункту: числова пряма, графік; spin — анімація тіла обертання. */
  items: { term: Rich; text: Rich; example?: Rich; figure?: Figure; spin?: 'cylinder' | 'cone' | 'sphere' }[];
};

/** Прийом швидкого рахунку або міркування. */
export type Trick = {
  title: string;
  /** Суть прийому. */
  text: Rich;
  /** Приклад з точними числами. */
  example: Rich;
  /** Коли прийом не зручний або де легко помилитися. */
  caution?: Rich;
};

/**
 * Справжнє завдання НМТ минулих років (офіційна публікація УЦОЯО), як приклад із розв'язком у темі.
 * Текст умови — дослівно; відповідь — з офіційного ключа; solved — частка учасників, що відповіли правильно.
 */
export type PastTask = {
  /** Напр. «НМТ-2025, сесія 1, № 3». */
  src: string;
  topic: string;
  stem: Rich;
  figure?: Figure;
  /** Кілька підписаних малюнків (графіки 1–3, прямокутники А–Д). */
  figs?: { cap: string; fig: Figure }[];
  /** Вибір однієї відповіді: варіанти А–Д і номер правильного. */
  options?: Rich[];
  key?: number;
  /** Відповідність: рядки 1–3, варіанти А–Д і правильні літери для кожного рядка. */
  match?: { rows: Rich[]; opts: Rich[]; key: number[] };
  /** Коротка відповідь. */
  answer?: string;
  /** Відсоток учасників, що розв'язали правильно (P-value). */
  solved?: number;
  steps: Rich[];
};
