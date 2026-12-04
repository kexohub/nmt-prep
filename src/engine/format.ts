/** Форматування чисел по-українськи: кома в дробах, пробіл між тисячами. */
export function num(x: number, maxDecimals = 2): string {
  const rounded = Number(x.toFixed(maxDecimals));
  const [int, frac] = Math.abs(rounded).toString().split('.');
  const grouped = int.length > 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : int;
  return (rounded < 0 ? '−' : '') + grouped + (frac ? ',' + frac : '');
}

/** Те саме, але для вставки в LaTeX ($...$): кома в фігурних дужках, тонкий пробіл між тисячами. */
export function tnum(x: number, maxDecimals = 2): string {
  return num(x, maxDecimals).replace(',', '{,}').replace(/ /g, '\\,').replace('−', '-');
}

/** Розбирає відповідь дитини: «12,5», «12.5», « -3 » → число; інакше null. */
export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(/\s/g, '').replace('−', '-').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

export function isClose(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-9;
}
