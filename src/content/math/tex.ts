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
