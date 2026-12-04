/**
 * Підготовка тексту з формулами ($...$) до показу, щоб дитині було легко читати.
 * Працюємо лише з текстом поза формулами.
 */

const isMath = (s: string) => s.length > 1 && s.startsWith('$') && s.endsWith('$');
const split = (text: string) => text.split(/(\$[^$]+\$)/g);

/** Формула закінчується числом: «$72 : 3{,}6 = 20$», «$3{,}6$». */
const endsWithNumber = (math: string) => /\d\s*\$$/.test(math);

/**
 * Крапка одразу після числа читається як десятковий дріб («ділимо на 3,6. м/с…»), тому:
 * крапку в кінці рядка після числа прибираємо, а речення після такої крапки починаємо з нового рядка.
 */
export function numberDots(text: string): string {
  const parts = split(text);
  for (let i = 0; i < parts.length; i++) {
    if (isMath(parts[i])) continue;
    // Крапка після формули, яка закінчується числом.
    if (i > 0 && isMath(parts[i - 1]) && endsWithNumber(parts[i - 1])) {
      parts[i] = parts[i].replace(/^\.(?:[ \t]+(?=\S)|(?=\n)|$)/, (m) => (m.length > 1 ? '\n' : ''));
      // «… $3{,}6$. $x$…»: далі одразу формула.
      if (i + 1 < parts.length && /^\.[ \t]+$/.test(parts[i])) parts[i] = '\n';
    }
    // Крапка після числа у звичайному тексті: «… 15, 17.» або «… 17. Далі».
    parts[i] = parts[i].replace(/(\d)\.(?:[ \t]+(?=\S)|(?=\n)|$)/g, (m, d) => (m.length > 2 ? `${d}\n` : d));
  }
  return parts.join('');
}

/** Кожне речення і кожна частина через «;» — з нового рядка (для лайфхаків і коротких пояснень). */
export function toLines(text: string): string {
  return split(arrows(text))
    .map((p, i, all) => (isMath(p) ? p : p.replace(i + 1 < all.length ? /([.!?;])[ \t]+(?=\S|$)/g : /([.!?;])[ \t]+(?=\S)/g, '$1\n')))
    .join('');
}

/**
 * «$2^{x+1} = 8$: $x + 1 = 3$» — двокрапку після формули дитина плутає з діленням,
 * тому те, що з неї випливає, переносимо на новий рядок зі стрілкою: «… = 8\n⇒ x + 1 = 3».
 */
export function arrows(text: string): string {
  const parts = split(text);
  for (let i = 1; i < parts.length; i++) {
    if (!isMath(parts[i]) && isMath(parts[i - 1])) parts[i] = parts[i].replace(/^:[ \t]+(?=\S|$)/, '\n⇒ ');
  }
  return parts.join('');
}
