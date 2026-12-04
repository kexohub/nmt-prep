/**
 * Галерея малюнків для перевірки очима: npm run figures → drafts/figures.html.
 * Для кожного прототипу з малюнками — кілька варіантів умови з малюнком і малюнком до розв'язку.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { READY_TOPICS } from '../src/content';
import { buildTask } from '../src/engine/build';
import { render } from '../src/ui/Figure';

const only = process.argv[2];
const css = readFileSync('src/style.css', 'utf8');
const parts: string[] = [];
for (const topic of READY_TOPICS) {
  if (only && !topic.id.startsWith(only)) continue;
  for (const p of topic.prototypes) {
    const cards: string[] = [];
    for (let i = 0; i < 4; i++) {
      const t = buildTask(p, 500 + i * 97);
      if (!t.figure && !t.solutionFigure) continue;
      const task = t.figure ? `<div class="figure">${render(t.figure)}</div>` : '';
      const sol = t.solutionFigure ? `<p class="stem">До розв'язку:</p><div class="figure">${render(t.solutionFigure)}</div>` : '';
      cards.push(`<div class="card"><p class="stem">${t.stem.replace(/</g, '&lt;')}</p>${task}${sol}</div>`);
    }
    if (cards.length) parts.push(`<h2>${p.id} — ${p.title}</h2><div class="gal">${cards.join('')}</div>`);
  }
}
writeFileSync('drafts/figures.html', `<!doctype html><meta charset="utf-8"><style>${css}.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:10px}.card{margin:0}.stem{font-size:13px}</style><body style="padding:12px">${parts.join('')}</body>`);
console.log(`drafts/figures.html: ${parts.length} прототипів з малюнками`);
