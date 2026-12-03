import { renderLineChartSvg } from '../lib/charts';
import { icons } from '../lib/icons';
import { actions, state } from '../lib/state';
import { escapeHtml } from '../types';

function exportStats(format: 'csv' | 'json'): void {
  const history = state.snapshot?.telemetryHistory ?? [];
  const content =
    format === 'json'
      ? JSON.stringify(history, null, 2)
      : [
          'timestamp_unix_ms,avg_rtt_ms,active_peers,swarm_tps,standard_tps',
          ...history.map(
            (r) =>
              `${r.timestampUnixMs},${r.avgRttMs},${r.activePeers},${r.speculativeTps},${r.sequentialTps}`
          ),
        ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `clustup-stats-${Date.now()}.${format}`;
  a.click();
  URL.revokeObjectURL(url);
}

export function renderStatsView(container: HTMLElement): void {
  const snap = state.snapshot;
  const history = snap?.telemetryHistory ?? [];
  const latest = history[history.length - 1];
  const speedup =
    latest && latest.sequentialTps > 0
      ? (latest.speculativeTps / latest.sequentialTps).toFixed(1)
      : '—';

  const speedSeries = [
    {
      name: 'Swarm',
      color: '#8b6cf6',
      values: history.map((h) => h.speculativeTps),
    },
    ...(state.showStandardBaseline
      ? [
          {
            name: 'Standard',
            color: '#656b7c',
            values: history.map((h) => h.sequentialTps),
            dashed: true,
          },
        ]
      : []),
  ];

  const pingSeries = [
    {
      name: 'Ping',
      color: '#5b76e8',
      values: history.map((h) => h.avgRttMs),
    },
  ];

  const failovers = snap?.failoverHistory ?? [];

  container.innerHTML = `
    <div class="stack">
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon">${icons.zap}</div>
          <div>
            <div class="kpi-label">Current Speed</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${latest ? latest.speculativeTps.toFixed(1) : '—'}</span>
              <span class="kpi-unit">tok/s</span>
            </div>
          </div>
          <div class="kpi-sub good">Swarm mode</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${icons.stats}</div>
          <div>
            <div class="kpi-label">Speedup</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${speedup}x</span>
            </div>
          </div>
          <div class="kpi-sub muted">vs standard split</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${icons.signal}</div>
          <div>
            <div class="kpi-label">Average Ping</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${latest ? latest.avgRttMs.toFixed(1) : '—'}</span>
              <span class="kpi-unit">ms</span>
            </div>
          </div>
          <div class="kpi-sub muted">Local Wi-Fi</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${icons.shield}</div>
          <div>
            <div class="kpi-label">Recoveries</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${failovers.length}</span>
            </div>
          </div>
          <div class="kpi-sub muted">Auto failovers</div>
        </div>
      </section>

      <section class="equal-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Speed</h2>
              <div class="chart-legend" style="margin-top: 4px">
                <span class="chart-legend-item">
                  <span class="chart-swatch" style="background: #8b6cf6"></span> Swarm
                </span>
                ${
                  state.showStandardBaseline
                    ? `<span class="chart-legend-item">
                        <span class="chart-swatch" style="background: #656b7c"></span> Standard
                      </span>`
                    : ''
                }
              </div>
            </div>
            <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-secondary); cursor: pointer">
              <input id="baseline-toggle" type="checkbox" ${state.showStandardBaseline ? 'checked' : ''} />
              Compare
            </label>
          </div>
          ${renderLineChartSvg(speedSeries, 'tok/s')}
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Network Ping</h2>
              <div class="chart-legend" style="margin-top: 4px">
                <span class="chart-legend-item">
                  <span class="chart-swatch" style="background: #5b76e8"></span> Latency
                </span>
              </div>
            </div>
            <div style="display: flex; gap: 8px">
              <button type="button" class="btn btn-sm btn-secondary" id="export-csv-btn">
                ${icons.download} CSV
              </button>
              <button type="button" class="btn btn-sm btn-secondary" id="export-json-btn">
                ${icons.download} JSON
              </button>
            </div>
          </div>
          ${renderLineChartSvg(pingSeries, 'ms')}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Event Log</h2>
          <span class="badge badge-neutral tabular">${failovers.length}</span>
        </div>

        ${
          failovers.length > 0
            ? `<div class="log-list">
                ${failovers
                  .map(
                    (ev) => `
                    <div class="log-item">
                      <span>${escapeHtml(ev.message)}</span>
                      <span class="badge badge-amber tabular">${(ev.recoveryMs / 1000).toFixed(1)}s</span>
                    </div>
                  `
                  )
                  .join('')}
              </div>`
            : `<div class="empty-box">No disconnects recorded yet.</div>`
        }
      </section>
    </div>
  `;

  container.querySelector<HTMLInputElement>('#baseline-toggle')?.addEventListener('change', (e) => {
    actions.setShowStandardBaseline((e.target as HTMLInputElement).checked);
  });
  container.querySelector('#export-csv-btn')?.addEventListener('click', () => exportStats('csv'));
  container.querySelector('#export-json-btn')?.addEventListener('click', () => exportStats('json'));
}
