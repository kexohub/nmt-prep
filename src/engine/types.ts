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
    }
  | {
      kind: 'short_answer';
      stem: Rich;
      /** Числова відповідь; на НМТ її записують десятковим дробом. */
      value: number;
      unit?: string;
      steps: Rich[];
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
      points: 2;
    };

export type Topic = {
  id: string;
  subject: 'math';
  number: number;
  title: string;
  /** Короткий конспект: абзаци тексту з формулами. */
  summary: Rich[];
  /** Ключові формули теми. */
  formulas: { name: string; tex: string }[];
  prototypes: Prototype[];
};
