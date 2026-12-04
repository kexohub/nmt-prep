/** Спільні помічники для запису формул у прототипах. */

export const M = (tex: string) => `$${tex}$`;

/** Член з коефіцієнтом: 1·x → x, −1·x → −x. */
function term(c: number, v: string, first: boolean): string {
  const sign = c < 0 ? '-' : first ? '' : '+';
  const abs = Math.abs(c);
  return `${sign} ${abs === 1 && v ? '' : abs}${v}`.trim();
}

/** Многочлен із пар [коефіцієнт, змінна]: [[1,'x^2'],[-5,'x'],[6,'']] → x^2 - 5x + 6. */
export function poly(parts: [number, string][]): string {
  const out: string[] = [];
  for (const [c, v] of parts) {
    if (c === 0) continue;
    out.push(term(c, v, out.length === 0));
  }
  return out.join(' ') || '0';
}

/** Основні піфагорові трійки, які варто знати напам'ять. */
const BASE_TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

/**
 * Якщо (a, b, c) — кратне відомої трійки, повертає підказку на зразок «(3, 4, 5) · 2», інакше null.
 * Порядок катетів не важливий.
 */
export function tripleHint(a: number, b: number, c: number): string | null {
  const [x, y] = a < b ? [a, b] : [b, a];
  for (const [p, q, r] of BASE_TRIPLES) {
    const k = c / r;
    if (Number.isInteger(k) && x === p * k && y === q * k) return k === 1 ? `(${p}, ${q}, ${r})` : `(${p}, ${q}, ${r}) \\cdot ${k}`;
  }
  return null;
}

/** «Просторові трійки»: a² + b² + c² = d², які є в лайфхаках тем 33 і 35. */
const BASE_QUADS = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11]];

/** Якщо (x, y, z, d) — кратне відомої просторової трійки (у будь-якому порядку), повертає підказку, інакше null. */
export function quadHint(x: number, y: number, z: number, d: number): string | null {
  const s = [x, y, z].sort((p, q) => p - q);
  for (const [a, b, c, r] of BASE_QUADS) {
    const k = d / r;
    if (Number.isInteger(k) && s[0] === a * k && s[1] === b * k && s[2] === c * k) return k === 1 ? `(${a}, ${b}, ${c}) \\to ${r}` : `(${a}, ${b}, ${c}) \\to ${r}$, помножена на $${k}`;
  }
  return null;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Нескоротний дріб у LaTeX: 6/8 → \dfrac{3}{4}, 4/2 → 2. */
export function frac(p: number, q: number): string {
  if (q < 0) [p, q] = [-p, -q];
  const g = gcd(p, q) || 1;
  const [a, b] = [p / g, q / g];
  if (b === 1) return `${a}`;
  return `${a < 0 ? '-' : ''}\\dfrac{${Math.abs(a)}}{${b}}`;
}

/** Точка (x; y) у LaTeX. */
export const pt = (x: number | string, y: number | string) => `(${x};\\ ${y})`;

/** Українська множина: plural(5, 'книжка', 'книжки', 'книжок') → «книжок». */
export function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/** Кількість розміщень A(n, k) = n·(n−1)·…·(n−k+1). */
export function arrangements(n: number, k: number): number {
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
}

/** Кількість комбінацій C(n, k). */
export function combinations(n: number, k: number): number {
  return arrangements(n, k) / factorial(k);
}

/** Усі піфагорові трійки (a < b < c) з гіпотенузою до max, разом із кратними. */
export function pythTriples(max = 50): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let a = 3; a < max; a++)
    for (let b = a + 1; b < max; b++) {
      const c = Math.round(Math.hypot(a, b));
      if (c <= max && c * c === a * a + b * b) out.push([a, b, c]);
    }
  return out;
}
