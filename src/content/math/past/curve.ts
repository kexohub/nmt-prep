import type { P } from '../../../engine/figure';

/**
 * Плавна монотонна крива через вузли (кубічний сплайн Фріча — Карлсона):
 * між сусідніми вузлами не з'являються зайві горби, тож вершини й западини — саме у вузлах.
 */
export function spline(nodes: P[]): (x: number) => number {
  const n = nodes.length;
  const h = nodes.slice(1).map((p, i) => p[0] - nodes[i][0]);
  const d = nodes.slice(1).map((p, i) => (p[1] - nodes[i][1]) / h[i]);
  const m = nodes.map((_, i) => {
    if (i === 0) return d[0];
    if (i === n - 1) return d[n - 2];
    return d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  });
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > nodes[i + 1][0]) i++;
    const t = (x - nodes[i][0]) / h[i];
    const [y0, y1] = [nodes[i][1], nodes[i + 1][1]];
    const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
    const h10 = t ** 3 - 2 * t ** 2 + t;
    const h01 = -2 * t ** 3 + 3 * t ** 2;
    const h11 = t ** 3 - t ** 2;
    return h00 * y0 + h10 * h[i] * m[i] + h01 * y1 + h11 * h[i] * m[i + 1];
  };
}
