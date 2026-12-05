import { useMemo } from 'react';
import { figurePoints, type Figure as Fig, type P } from '../engine/figure';

const MAX_W = 320;
const MAX_H = 230;
const PAD = 30;
const BIG_W = 340;
const BIG_H = 300;

type V = [number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const unit = (a: V): V => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const f = (x: number) => Number(x.toFixed(1));
/** Унікальні id штриховок: кожен малюнок має власні визерунки. */
let svgId = 0;

/** Малюнок до задачі (SVG). Масштаб підбирається автоматично, підписи завжди однакового розміру. */
export function Figure({ fig }: { fig: Fig }) {
  const svg = useMemo(() => render(fig), [fig]);
  return <div className="figure" role="img" aria-label="Малюнок до задачі" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function render(fig: Fig): string {
  const pts = figurePoints(fig);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [mw, mh] = fig.big ? [BIG_W, BIG_H] : [MAX_W, MAX_H];
  const k = Math.min((mw - 2 * PAD) / Math.max(x1 - x0, 1e-9), (mh - 2 * PAD) / Math.max(y1 - y0, 1e-9));
  const W = (x1 - x0) * k + 2 * PAD;
  const H = (y1 - y0) * k + 2 * PAD;
  const S = (p: P): V => [PAD + (p[0] - x0) * k, PAD + (y1 - p[1]) * k];
  const dir = (p: P): V => unit([p[0], -p[1]]);
  const out: string[] = [];
  const dash = (d?: boolean) => (d ? ' stroke-dasharray="5 4"' : '');
  const id = `f${++svgId}`;

  if (fig.grid) {
    const { x, y } = fig.grid;
    for (let i = Math.ceil(x[0]); i <= x[1]; i++) {
      const [a, b] = [S([i, y[0]]), S([i, y[1]])];
      out.push(`<line class="grid" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"/>`);
    }
    for (let j = Math.ceil(y[0]); j <= y[1]; j++) {
      const [a, b] = [S([x[0], j]), S([x[1], j])];
      out.push(`<line class="grid" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"/>`);
    }
    const [ax0, ax1, ay0, ay1] = [S([x[0], 0]), S([x[1], 0]), S([0, y[0]]), S([0, y[1]])];
    out.push(`<line class="axis" x1="${f(ax0[0])}" y1="${f(ax0[1])}" x2="${f(ax1[0])}" y2="${f(ax1[1])}" marker-end="url(#arr)"/>`);
    out.push(`<line class="axis" x1="${f(ay0[0])}" y1="${f(ay0[1])}" x2="${f(ay1[0])}" y2="${f(ay1[1])}" marker-end="url(#arr)"/>`);
    const o = S([0, 0]);
    const one = S([1, 0]);
    out.push(`<text class="small" x="${f(ax1[0] - 4)}" y="${f(ax1[1] - 8)}" text-anchor="end">x</text>`);
    out.push(`<text class="small" x="${f(ay1[0] + 8)}" y="${f(ay1[1] + 4)}">y</text>`);
    out.push(`<text class="small" x="${f(o[0] - 4)}" y="${f(o[1] + 14)}" text-anchor="end">0</text>`);
    out.push(`<text class="small" x="${f(one[0])}" y="${f(one[1] + 14)}" text-anchor="middle">1</text>`);
    const oneY = S([0, 1]);
    if (y[1] >= 1) out.push(`<text class="small" x="${f(oneY[0] - 5)}" y="${f(oneY[1])}" text-anchor="end" dominant-baseline="central">1</text>`);
  }

  for (const it of fig.items) {
    switch (it.t) {
      case 'line': {
        const d = it.pts.map((p, i) => `${i ? 'L' : 'M'}${f(S(p)[0])} ${f(S(p)[1])}`).join(' ') + (it.closed ? ' Z' : '');
        if (it.faint) out.push(`<path d="${d}" class="grid"/>`);
        else if (it.hatch) out.push(`<path d="${d}" class="hatch" fill="url(#${id}h${it.hatch})"/>`);
        else out.push(`<path d="${d}" class="${it.area ? 'shape area' : it.fill ? 'shape fill' : 'shape'}${it.bold ? ' bold' : ''}"${dash(it.dash)}/>`);
        break;
      }
      case 'circle': {
        const c = S(it.c);
        out.push(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(it.r * k)}" class="${it.fill ? 'shape fill' : 'shape'}"${dash(it.dash)}/>`);
        break;
      }
      case 'ellipse': {
        const c = S(it.c);
        const [rx, ry] = [it.rx * k, it.ry * k];
        if (!it.part || it.part === 'all') {
          out.push(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx)}" ry="${f(ry)}" class="shape"${dash(it.dash)}/>`);
        } else {
          const sweep = it.part === 'front' ? 0 : 1;
          out.push(`<path d="M${f(c[0] - rx)} ${f(c[1])} A${f(rx)} ${f(ry)} 0 0 ${sweep} ${f(c[0] + rx)} ${f(c[1])}" class="shape"${dash(it.dash)}/>`);
        }
        break;
      }
      case 'angle': {
        const v = S(it.v);
        const da = unit(sub(S(it.a), v));
        const db = unit(sub(S(it.b), v));
        const r = it.size ?? 18;
        if (it.right) {
          const s = 11;
          const p1 = add(v, mul(da, s));
          const p2 = add(p1, mul(db, s));
          const p3 = add(v, mul(db, s));
          out.push(`<path d="M${f(p1[0])} ${f(p1[1])} L${f(p2[0])} ${f(p2[1])} L${f(p3[0])} ${f(p3[1])}" class="mark"/>`);
        } else {
          const cross = da[0] * db[1] - da[1] * db[0];
          const sweep = cross > 0 ? 1 : 0;
          for (let i = 0; i < (it.n ?? 1); i++) {
            const ri = r + i * 4;
            const a = add(v, mul(da, ri));
            const b = add(v, mul(db, ri));
            out.push(`<path d="M${f(a[0])} ${f(a[1])} A${ri} ${ri} 0 0 ${sweep} ${f(b[0])} ${f(b[1])}" class="mark"/>`);
          }
        }
        if (it.label) {
          const cross = da[0] * db[1] - da[1] * db[0];
          const theta = Math.acos(Math.max(-1, Math.min(1, da[0] * db[0] + da[1] * db[1])));
          const phi = (cross >= 0 ? 1 : -1) * theta * (it.lpos ?? 0.5);
          const bis: V = [da[0] * Math.cos(phi) - da[1] * Math.sin(phi), da[0] * Math.sin(phi) + da[1] * Math.cos(phi)];
          const at = add(v, mul(bis, r + 16 + ((it.n ?? 1) - 1) * 4));
          out.push(`<text x="${f(at[0])}" y="${f(at[1])}" text-anchor="middle" dominant-baseline="central">${esc(it.label)}</text>`);
        }
        break;
      }
      case 'tick': {
        const a = S(it.a);
        const b = S(it.b);
        const m = mul(add(a, b), 0.5);
        const u = unit(sub(b, a));
        const nrm: V = [-u[1], u[0]];
        for (let i = 0; i < it.n; i++) {
          const c = add(m, mul(u, (i - (it.n - 1) / 2) * 4));
          const p = add(c, mul(nrm, 5));
          const q = add(c, mul(nrm, -5));
          out.push(`<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" class="mark"/>`);
        }
        break;
      }
      case 'dot': {
        const c = S(it.at);
        out.push(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${it.open ? 3.5 : 3}" class="${it.open ? 'dot open' : 'dot'}"/>`);
        break;
      }
      case 'arrow': {
        const a = S(it.a);
        const b = S(it.b);
        out.push(`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" class="${it.axis ? 'axis' : it.bold ? 'shape bold' : 'shape'}" marker-end="url(#${it.bold ? 'arrb' : 'arr'})"/>`);
        break;
      }
      case 'text': {
        let at = S(it.at);
        let anchor = 'middle';
        if (it.push) {
          const d = dir(it.push);
          at = add(at, mul(d, it.off ?? 13));
          anchor = d[0] > 0.35 ? 'start' : d[0] < -0.35 ? 'end' : 'middle';
        }
        out.push(`<text x="${f(at[0])}" y="${f(at[1])}" text-anchor="${anchor}" dominant-baseline="central"${it.small ? ' class="small"' : ''}>${esc(it.s)}</text>`);
        break;
      }
    }
  }
  const hatch = (n: number, rot: number) =>
    `<pattern id="${id}h${n}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><line x1="0" y1="0" x2="0" y2="7" class="hatchline${n === 2 ? ' two' : ''}"/></pattern>`;
  const defs = '<defs>' + (fig.items.some((it) => it.t === 'line' && it.hatch) ? hatch(1, 45) + hatch(2, -45) : '') + '<marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="arrowhead"/></marker><marker id="arrb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="arrowhead bold"/></marker></defs>';
  return `<svg viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" xmlns="http://www.w3.org/2000/svg">${defs}${out.join('')}</svg>`;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
