import katex from 'katex';
import { useMemo } from 'react';

/** Показує текст із формулами між $...$ (KaTeX). */
export function Rich({ text, block = false }: { text: string; block?: boolean }) {
  const html = useMemo(() => {
    return text
      .split(/(\$[^$]+\$)/g)
      .map((part) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 1) {
          return katex.renderToString(part.slice(1, -1), { throwOnError: false, displayMode: false });
        }
        return part.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      })
      .join('');
  }, [text]);
  const Tag = block ? 'div' : 'span';
  return <Tag className="rich" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Formula({ tex }: { tex: string }) {
  const html = useMemo(() => katex.renderToString(tex, { throwOnError: false, displayMode: true }), [tex]);
  return <div className="formula" dangerouslySetInnerHTML={{ __html: html }} />;
}
