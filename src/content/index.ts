import { topic01 } from './math/t01-numbers';
import { topic02 } from './math/t02-modulus';
import { topic03 } from './math/t03-powers';
import { topic04 } from './math/t04-percent';
import { topic05 } from './math/t05-word-problems';
import { topic06 } from './math/t06-polynomials';
import { topic07 } from './math/t07-rational';
import { topic08 } from './math/t08-logarithms';
import { topic09 } from './math/t09-trigonometry';
import { topic10 } from './math/t10-equations';
import { topic11 } from './math/t11-rational-equations';
import { topic12 } from './math/t12-exponential';
import { topic13 } from './math/t13-log-equations';
import { topic14 } from './math/t14-trig-equations';
import { topic15 } from './math/t15-systems';
import { topic16 } from './math/t16-parameter';
import { topic17 } from './math/t17-word-equations';
import { topic18 } from './math/t18-progressions';
import { topic19 } from './math/t19-functions';
import { topic20 } from './math/t20-elementary-functions';
import { topic21 } from './math/t21-derivative';
import { topic22 } from './math/t22-analysis';
import { topic23 } from './math/t23-integral';
import { topic24 } from './math/t24-combinatorics';
import { topic25 } from './math/t25-probability';
import { topic26 } from './math/t26-angles';
import { topic27 } from './math/t27-triangles';
import { topic28 } from './math/t28-quadrilaterals';
import { topic29 } from './math/t29-circle-polygons';
import { topic30 } from './math/t30-areas';
import { topic31 } from './math/t31-coordinates';
import { topic32 } from './math/t32-lines-planes';
import { topic33 } from './math/t33-polyhedra';
import { topic34 } from './math/t34-solids';
import { topic35 } from './math/t35-space-coordinates';
import type { Topic } from '../engine/types';
import { NOTES_A } from './math/notes-a';
import { NOTES_B } from './math/notes-b';
import { NOTES_C } from './math/notes-c';
import { EXTRA_A } from './math/extra-a';
import { EXTRA_B } from './math/extra-b';
import { EXTRA_C } from './math/extra-c';
import { EXTRA_D } from './math/extra-d';
import { TRICKS } from './math/tricks';

/** Усі 35 тем математики (програма ЗНО/НМТ). ready = є прототипи. */
export const MATH_TOPICS: { number: number; title: string; topic?: Topic }[] = [
  { number: 1, title: topic01.title, topic: topic01 },
  { number: 2, title: topic02.title, topic: topic02 },
  { number: 3, title: topic03.title, topic: topic03 },
  { number: 4, title: topic04.title, topic: topic04 },
  { number: 5, title: topic05.title, topic: topic05 },
  { number: 6, title: topic06.title, topic: topic06 },
  { number: 7, title: topic07.title, topic: topic07 },
  { number: 8, title: topic08.title, topic: topic08 },
  { number: 9, title: topic09.title, topic: topic09 },
  { number: 10, title: topic10.title, topic: topic10 },
  { number: 11, title: topic11.title, topic: topic11 },
  { number: 12, title: topic12.title, topic: topic12 },
  { number: 13, title: topic13.title, topic: topic13 },
  { number: 14, title: topic14.title, topic: topic14 },
  { number: 15, title: topic15.title, topic: topic15 },
  { number: 16, title: topic16.title, topic: topic16 },
  { number: 17, title: topic17.title, topic: topic17 },
  { number: 18, title: topic18.title, topic: topic18 },
  { number: 19, title: topic19.title, topic: topic19 },
  { number: 20, title: topic20.title, topic: topic20 },
  { number: 21, title: topic21.title, topic: topic21 },
  { number: 22, title: topic22.title, topic: topic22 },
  { number: 23, title: topic23.title, topic: topic23 },
  { number: 24, title: topic24.title, topic: topic24 },
  { number: 25, title: topic25.title, topic: topic25 },
  { number: 26, title: topic26.title, topic: topic26 },
  { number: 27, title: topic27.title, topic: topic27 },
  { number: 28, title: topic28.title, topic: topic28 },
  { number: 29, title: topic29.title, topic: topic29 },
  { number: 30, title: topic30.title, topic: topic30 },
  { number: 31, title: topic31.title, topic: topic31 },
  { number: 32, title: topic32.title, topic: topic32 },
  { number: 33, title: topic33.title, topic: topic33 },
  { number: 34, title: topic34.title, topic: topic34 },
  { number: 35, title: topic35.title, topic: topic35 },
];

const NOTES = { ...NOTES_A, ...NOTES_B, ...NOTES_C };
for (const t of MATH_TOPICS) {
  if (t.topic && TRICKS[t.topic.id]) t.topic.tricks = TRICKS[t.topic.id];
  if (t.topic && NOTES[t.topic.id]) t.topic.notes = NOTES[t.topic.id];
  // Нові типи задач за зразком демоваріантів НМТ (додаються один раз).
  if (t.topic && EXTRA_A[t.topic.id]) for (const p of EXTRA_A[t.topic.id]) if (!t.topic.prototypes.includes(p)) t.topic.prototypes.push(p);
  // Нові типи за зразком тестів ЗНО 2016–2021.
  if (t.topic && EXTRA_B[t.topic.id]) for (const p of EXTRA_B[t.topic.id]) if (!t.topic.prototypes.includes(p)) t.topic.prototypes.push(p);
  // Нові типи за зразком справжніх НМТ 2022–2025.
  if (t.topic && EXTRA_C[t.topic.id]) for (const p of EXTRA_C[t.topic.id]) if (!t.topic.prototypes.includes(p)) t.topic.prototypes.push(p);
  // Підсилення тем з найменшою кількістю типів.
  if (t.topic && EXTRA_D[t.topic.id]) for (const p of EXTRA_D[t.topic.id]) if (!t.topic.prototypes.includes(p)) t.topic.prototypes.push(p);
}

export const READY_TOPICS: Topic[] = MATH_TOPICS.flatMap((t) => (t.topic ? [t.topic] : []));
