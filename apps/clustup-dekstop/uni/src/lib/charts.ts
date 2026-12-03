import { escapeHtml } from '../types';

export interface RingSlice {
  label: string;
  value: number;
  color: string;
}

export function renderMemoryRingSvg(
  slices: RingSlice[],
  total: number,
  centerValue: string,
  centerLabel: string
): string {
  const safeTotal = Math.max(total, 0.001);
  const radii = [74, 58, 42];
  const strokeWidth = 10;
  const cx = 88;
  const cy = 88;

  const tracks = slices
    .slice(0, 3)
    .map((slice, idx) => {
      const r = radii[idx];
      const circ = 2 * Math.PI * r;
      const ratio = Math.max(0, Math.min(1, slice.value / safeTotal));
      const dash = circ * ratio;
      const gap = circ - dash;
      return `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#222532" stroke-width="${strokeWidth}" />
        <circle
          cx="${cx}"
          cy="${cy}"
          r="${r}"
          fill="none"
          stroke="${slice.color}"
          stroke-width="${strokeWidth}"
          stroke-linecap="round"
          stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}"
          transform="rotate(-90 ${cx} ${cy})"
        />
      `;
    })
    .join('');

  return `
    <svg class="ring-chart-box" viewBox="0 0 176 176" role="img" aria-label="${escapeHtml(centerValue)} ${escapeHtml(centerLabel)}">
      ${tracks}
      <text x="${cx}" y="${cy - 3}" text-anchor="middle" fill="#f2f4f8" font-size="16" font-weight="600">${escapeHtml(centerValue)}</text>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="#8f95a6" font-size="11">${escapeHtml(centerLabel)}</text>
    </svg>
  `;
}

export interface ChartSeries {
  name: string;
  color: string;
  values: number[];
  dashed?: boolean;
}

export function renderLineChartSvg(series: ChartSeries[], unit: string): string {
  const width = 520;
  const height = 210;
  const padLeft = 42;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allValues = series.flatMap((s) => s.values);
  const rawMax = allValues.length > 0 ? Math.max(...allValues) : 10;
  const maxVal = Math.max(1, Math.ceil(rawMax * 1.15));
  const count = Math.max(2, ...series.map((s) => s.values.length));

  const gridSteps = 4;
  const gridLines = Array.from({ length: gridSteps + 1 }, (_, i) => {
    const ratio = i / gridSteps;
    const y = padTop + plotH * ratio;
    const val = Math.round(maxVal * (1 - ratio));
    return `
      <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="#20232e" stroke-width="1" />
      <text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#656b7c" font-size="10.5">${val}</text>
    `;
  }).join('');

  const paths = series
    .map((s) => {
      if (s.values.length === 0) return '';
      const pts = s.values
        .map((v, idx) => {
          const x = padLeft + (idx / Math.max(1, count - 1)) * plotW;
          const y = padTop + plotH - (Math.max(0, v) / maxVal) * plotH;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

      const lastVal = s.values[s.values.length - 1];
      const lastX = padLeft + ((s.values.length - 1) / Math.max(1, count - 1)) * plotW;
      const lastY = padTop + plotH - (Math.max(0, lastVal) / maxVal) * plotH;

      return `
        <polyline
          fill="none"
          stroke="${s.color}"
          stroke-width="${s.dashed ? 1.5 : 2.2}"
          stroke-linejoin="round"
          stroke-linecap="round"
          ${s.dashed ? 'stroke-dasharray="5 5"' : ''}
          points="${pts}"
        />
        ${
          s.dashed
            ? ''
            : `<circle cx="${lastX.toFixed(1)}" cy="${lastY.toFixed(1)}" r="3.5" fill="${s.color}" />`
        }
      `;
    })
    .join('');

  const xLabels = `
    <text x="${padLeft}" y="${height - 6}" fill="#656b7c" font-size="10.5">Start</text>
    <text x="${width - padRight}" y="${height - 6}" text-anchor="end" fill="#656b7c" font-size="10.5">Now (${escapeHtml(unit)})</text>
  `;

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Performance chart">
      ${gridLines}
      ${paths}
      ${xLabels}
    </svg>
  `;
}
