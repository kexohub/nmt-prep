/**
 * Генерує чернетки завдань з прототипів для перевірки людиною.
 * Запуск: npm run drafts            (5 варіантів на прототип)
 *         npm run drafts -- 10      (10 варіантів)
 * Результат: drafts/<тема>.md (зручно читати) і drafts/<тема>.json (для імпорту).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { READY_TOPICS } from '../src/content';
import { buildTask, LETTERS } from '../src/engine/build';
import { num } from '../src/engine/format';

const perPrototype = Number(process.argv[2] ?? 5);
mkdirSync('drafts', { recursive: true });

for (const topic of READY_TOPICS) {
  const tasks = topic.prototypes.flatMap((p) => Array.from({ length: perPrototype }, (_, i) => buildTask(p, 1000 + i * 31)));
  const md: string[] = [
    `# Чернетки: тема ${topic.number}. ${topic.title}`,
    '',
    `Згенеровано ${tasks.length} завдань (${perPrototype} на кожен із ${topic.prototypes.length} прототипів). Перевір умову, відповідь і пояснення; помилку в прототипі виправляємо один раз — і вона зникає в усіх варіантах.`,
    '',
  ];
  for (const p of topic.prototypes) {
    md.push(`## ${p.title} (${p.id})`, '', `Правило: ${p.rule}`, '');
    for (const t of tasks.filter((x) => x.prototypeId === p.id)) {
      md.push(`**Seed ${t.seed}.** ${t.stem}${t.figure ? ' 🖼 (є малюнок — див. drafts/figures.html)' : t.solutionFigure ? ' 🖼 (малюнок до розв\'язку — див. drafts/figures.html)' : ''}`, '');
      if (t.kind === 'single_choice') {
        md.push(t.options.map((o, i) => `${LETTERS[i]}) ${o}${i === t.correctIndex ? ' ✅' : ''}`).join(' · '), '');
      } else {
        md.push(`Відповідь: **${num(t.value)}**${t.unit ? ' ' + t.unit : ''}`, '');
      }
      md.push(...t.steps.map((s, i) => `${i + 1}. ${s}`), '');
      if (t.shortcut) md.push(`⚡ Швидше: ${t.shortcut.join(' ')}`, '');
    }
  }
  if (topic.tricks?.length) {
    md.push('## Лайфхаки теми', '');
    for (const tr of topic.tricks) md.push(`**${tr.title}.** ${tr.text}`, '', `Приклад: ${tr.example}`, '', ...(tr.caution ? [`Зверни увагу: ${tr.caution}`, ''] : []));
  }
  writeFileSync(`drafts/${topic.id}.md`, md.join('\n'));
  writeFileSync(`drafts/${topic.id}.json`, JSON.stringify({ topic: topic.id, generatedPerPrototype: perPrototype, tasks }, null, 2));
  console.log(`drafts/${topic.id}: ${tasks.length} завдань`);
}
