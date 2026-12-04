/**
 * Кадр анімації «тіло обертання»: плоска фігура обертається навколо вертикальної осі
 * і залишає слід. Чиста функція: кут і прогрес → SVG-рядок, щоб її можна було тестувати.
 */
export type SpinKind = 'cylinder' | 'cone' | 'sphere';

type Pt = [number, number];
const S = 62; // пікселів на одиницю
const T = 0.32; // сплющення кіл у перспективі (вид трохи зверху)
const f = (x: number) => Number(x.toFixed(1));

/** Профіль: точки (r, y) у площині, що містить вісь (r ≥ 0 — відстань до осі). */
const PROFILE: Record<SpinKind, Pt[]> = {
  cylinder: [[0, 0], [1, 0], [1, 1.5], [0, 1.5]],
  cone: [[0, 0], [1, 0], [0, 1.6]],
  sphere: Array.from({ length: 33 }, (_, i): Pt => {
    const t = (Math.PI * i) / 32;
    return [Math.sin(t), Math.cos(t)];
  }),
};
/** Кола, які описують кутові точки фігури (висота, радіус). */
const RIMS: Record<SpinKind, { y: number; r: number }[]> = {
  cylinder: [{ y: 0, r: 1 }, { y: 1.5, r: 1 }],
  cone: [{ y: 0, r: 1 }],
  sphere: [{ y: 0, r: 1 }],
};
const AXIS: Record<SpinKind, [number, number]> = { cylinder: [-0.45, 2.05], cone: [-0.45, 2.15], sphere: [-1.4, 1.5] };

/** Точка на висоті y, на відстані r від осі, повернута на кут th, у координатах екрана. */
const pr = (r: number, y: number, th: number): Pt => [r * Math.cos(th) * S, -y * S + r * Math.sin(th) * S * T];
const pts = (ps: Pt[]) => ps.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');
const arc = (r: number, y: number, a: number, b: number, n = 48): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => pr(r, y, a + ((b - a) * i) / n));

/** Межі малюнка в пікселях: [x0, y0, ширина, висота]. */
export function spinBox(kind: SpinKind): [number, number, number, number] {
  const [a0, a1] = AXIS[kind];
  const low = Math.max(-a0 * S, ...RIMS[kind].map((m) => -m.y * S + m.r * S * T)) + 10;
  const top = -a1 * S - 18;
  return [-1.35 * S - 22, f(top), f(2.7 * S + 44), f(low - top)];
}

/** Силует готового тіла. */
function silhouette(kind: SpinKind): Pt[] {
  if (kind === 'cylinder') return [...arc(1, 0, Math.PI, 0), ...arc(1, 1.5, 0, -Math.PI)];
  if (kind === 'cone') return [...arc(1, 0, Math.PI, 0), pr(0, 1.6, 0)];
  return Array.from({ length: 65 }, (_, i): Pt => [Math.cos((2 * Math.PI * i) / 64) * S, Math.sin((2 * Math.PI * i) / 64) * S]);
}

/**
 * th — кут повороту (0…2π), p — наскільки тіло вже «намальоване» (0…1).
 * Слід: обриси фігури через кожні 30° і дуги, які описують її кутові точки.
 */
export function spinFrame(kind: SpinKind, th: number, p: number): string {
  const out: string[] = [];
  const prof = PROFILE[kind];
  // Готове тіло проявляється разом з обертанням.
  out.push(`<polygon class="body" points="${pts(silhouette(kind))}" fill-opacity="${f(0.28 * p * 100) / 100}"/>`);
  // Обриси тіла: задні половини кіл пунктиром.
  for (const m of RIMS[kind]) {
    const top = kind === 'cylinder' && m.y > 0;
    out.push(`<polyline class="edge${top ? '' : ' back'}" points="${pts(arc(m.r, m.y, Math.PI, 2 * Math.PI))}" opacity="${f(p)}"/>`);
    out.push(`<polyline class="edge" points="${pts(arc(m.r, m.y, 0, Math.PI))}" opacity="${f(p)}"/>`);
  }
  if (kind === 'sphere') out.push(`<polygon class="edge" points="${pts(silhouette(kind))}" opacity="${f(p)}"/>`);
  else if (kind === 'cone') out.push(`<polyline class="edge" points="${pts([pr(1, 0, Math.PI), pr(0, 1.6, 0), pr(1, 0, 0)])}" opacity="${f(p)}"/>`);
  else for (const s of [0, Math.PI]) out.push(`<line class="edge" x1="${f(pr(1, 0, s)[0])}" y1="${f(pr(1, 0, s)[1])}" x2="${f(pr(1, 1.5, s)[0])}" y2="${f(pr(1, 1.5, s)[1])}" opacity="${f(p)}"/>`);
  // Сліди фігури через кожні 30°.
  const outer = prof.filter((q) => q[0] > 1e-9);
  for (let a = Math.PI / 6; a < th - 1e-9 && a < 2 * Math.PI - 1e-9; a += Math.PI / 6) {
    out.push(`<polyline class="ghost" points="${pts(outer.map((q) => pr(q[0], q[1], a)))}"/>`);
  }
  // Дуги, які описують кутові точки.
  if (th > 0.01) for (const m of RIMS[kind]) out.push(`<polyline class="rim" points="${pts(arc(m.r, m.y, 0, Math.min(th, 2 * Math.PI)))}"/>`);
  // Сама фігура.
  out.push(`<polygon class="face" points="${pts(prof.map((q) => pr(q[0], q[1], th)))}"/>`);
  // Вісь і стрілка обертання.
  const [a0, a1] = AXIS[kind];
  out.push(`<line class="axis" x1="0" y1="${f(-a0 * S)}" x2="0" y2="${f(-a1 * S)}"/>`);
  const ya = a1 - 0.25;
  const ring = arc(0.22, ya, 0.5, 2 * Math.PI - 0.2, 24);
  out.push(`<polyline class="turn" points="${pts(ring)}"/>`);
  const [e, d] = [ring[ring.length - 1], ring[ring.length - 2]];
  const len = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1;
  const [ux, uy] = [(e[0] - d[0]) / len, (e[1] - d[1]) / len];
  out.push(`<polygon class="turn-head" points="${pts([[e[0] + ux * 6, e[1] + uy * 6], [e[0] - uy * 4, e[1] + ux * 4], [e[0] + uy * 4, e[1] - ux * 4]])}"/>`);
  out.push(`<text x="10" y="${f(-a1 * S + 4)}">вісь</text>`);
  // Підписи на фігурі.
  if (kind === 'sphere') {
    const e = pr(1, 0, th);
    out.push(`<line class="radius" x1="0" y1="0" x2="${f(e[0])}" y2="${f(e[1])}"/>`);
  }
  const R = pr(0.5, 0, th);
  out.push(`<text class="lbl" x="${f(R[0])}" y="${f(R[1] + (kind === 'sphere' ? -6 : 16))}" text-anchor="middle">R</text>`);
  if (kind === 'cylinder') {
    const h = pr(1, 0.75, th);
    out.push(`<text class="lbl" x="${f(h[0] + 8)}" y="${f(h[1] + 5)}">h</text>`);
  }
  if (kind === 'cone') out.push(`<text class="lbl" x="-14" y="${f(-0.8 * S + 5)}" text-anchor="middle">h</text>`);
  return out.join('');
}
