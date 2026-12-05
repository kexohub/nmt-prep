import katex from 'katex';
import { useMemo } from 'react';
import { numberDots } from './text';

/** Показує текст із формулами між $...$ (KaTeX). Перенос рядка — \n, **жирний** текст. */
export function Rich({ text, block = false }: { text: string; block?: boolean }) {
  const html = useMemo(() => {
    const parts = numberDots(text).split(/(\$[^$]+\$)/g);
    const out: string[] = [];
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (part.startsWith('$') && part.endsWith('$') && part.length > 1) {
        const math = katex.renderToString(part.slice(1, -1), { throwOnError: false, displayMode: false });
        // Розділовий знак після формули не переноситься на новий рядок окремо від неї.
        const punct = parts[i + 1]?.match(/^[,.;:!?)»]+/)?.[0] ?? '';
        if (punct) parts[i + 1] = parts[i + 1].slice(punct.length);
        out.push(punct ? `<span class="nobr">${math}${esc(punct)}</span>` : math);
      } else {
        // «км/год» не розриваємо на «км/» і «год».
        out.push(esc(part).replace(/\//g, '/\u2060').replace(/\n/g, '<br>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'));
      }
    }
    return out.join('');
  }, [text]);
  const Tag = block ? 'div' : 'span';
  return <Tag className="rich" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Formula({ tex }: { tex: string }) {
  const html = useMemo(() => katex.renderToString(tex, { throwOnError: false, displayMode: true }), [tex]);
  return <div className="formula" dangerouslySetInnerHTML={{ __html: html }} />;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
