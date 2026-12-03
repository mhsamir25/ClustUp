import { renderMemoryRingSvg } from '../lib/charts';
import { icons } from '../lib/icons';
import { actions, state } from '../lib/state';
import {
  escapeHtml,
  formatBytesGb,
  formatChipName,
  formatStatusLabel,
  GB,
  type CoverageStatus,
  type PeerSnapshot,
} from '../types';

function backupBadge(status: CoverageStatus | undefined, ratio: number): { cls: string; text: string } {
  const pct = Math.round(ratio * 100);
  switch (status) {
    case 'fullHotStandby':
      return { cls: 'badge-green', text: 'Backup Ready' };
    case 'partialStandby':
      return { cls: 'badge-amber', text: `${pct}% Backup` };
    case 'insufficientMemory':
      return { cls: 'badge-red', text: 'Needs More RAM' };
    default:
      return { cls: 'badge-neutral', text: 'No Backup' };
  }
}

function peerDotClass(peer: PeerSnapshot): string {
  if (peer.health === 'alive') return 'online';
  if (peer.health === 'suspect') return 'warn';
  return 'offline';
}

function peerBadgeClass(peer: PeerSnapshot): string {
  if (peer.health === 'alive') return 'badge-green';
  if (peer.health === 'suspect') return 'badge-amber';
  return 'badge-red';
}

function renderNodeCard(peer: PeerSnapshot, totalLayers: number): string {
  const primaryCount = peer.primaryRange
    ? Math.max(0, peer.primaryRange.end - peer.primaryRange.start)
    : 0;
  const standbyCount = peer.standbyRanges.reduce((acc, r) => acc + Math.max(0, r.end - r.start), 0);
  const denom = Math.max(totalLayers, primaryCount + standbyCount, 1);
  const primaryPct = Math.min(100, (primaryCount / denom) * 100);
  const standbyPct = Math.min(100 - primaryPct, (standbyCount / denom) * 100);

  const cardClasses = [
    'node-card',
    peer.isLocal ? 'local' : '',
    peer.health === 'dead' ? 'offline' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return `
    <div class="${cardClasses}">
      <div class="node-card-top">
        <div class="node-name-wrap">
          <div class="node-name">${escapeHtml(peer.hostname)}</div>
          <div class="node-chip">${escapeHtml(formatChipName(peer.accelerator))}</div>
        </div>
        <span class="badge ${peerBadgeClass(peer)}">
          <span class="status-dot ${peerDotClass(peer)}"></span>
          ${escapeHtml(formatStatusLabel(peer.health))}
        </span>
      </div>

      <div class="node-metrics">
        <div class="node-metric">
          <div class="node-metric-label">Memory</div>
          <div class="node-metric-val tabular">${formatBytesGb(peer.usableMemoryBytes)}</div>
        </div>
        <div class="node-metric">
          <div class="node-metric-label">Ping</div>
          <div class="node-metric-val tabular">${peer.isLocal ? 'Local' : `${peer.rttMs.toFixed(0)} ms`}</div>
        </div>
      </div>

      <div>
        <div class="layer-bar-label">
          <span>Main: ${primaryCount}</span>
          <span>Backup: ${standbyCount}</span>
        </div>
        <div class="layer-bar-track" aria-label="Layer share">
          <div class="layer-bar-primary" style="width: ${primaryPct.toFixed(1)}%"></div>
          <div class="layer-bar-backup" style="width: ${standbyPct.toFixed(1)}%"></div>
        </div>
      </div>

      <div class="node-card-footer">
        <span class="node-role-label">${peer.isLocal ? 'This device' : escapeHtml(peer.os)}</span>
        ${
          peer.isLocal
            ? '<span class="badge badge-accent">Host</span>'
            : `<button type="button" class="btn btn-sm ${
                peer.faultInjected ? 'btn-success-soft' : 'btn-danger-soft'
              }" data-toggle-fault="${escapeHtml(peer.nodeId)}">
                ${peer.faultInjected ? 'Reconnect' : 'Disconnect'}
              </button>`
        }
      </div>
    </div>
  `;
}

export function renderSwarmView(container: HTMLElement): void {
  const snap = state.snapshot;
  const peers = snap?.peers ?? [];
  const alivePeers = peers.filter((p) => p.health !== 'dead');
  const totalUsableBytes = alivePeers.reduce((sum, p) => sum + p.usableMemoryBytes, 0);

  const activeModel = state.catalog.find((m) => m.id === snap?.activeModelId);
  const totalLayers = snap?.shardPlan?.totalLayers ?? activeModel?.totalLayers ?? 48;

  const history = snap?.telemetryHistory ?? [];
  const latest = history[history.length - 1];
  const speedup =
    latest && latest.sequentialTps > 0
      ? (latest.speculativeTps / latest.sequentialTps).toFixed(1)
      : null;

  const primaryBytes =
    snap?.shardPlan?.assignments.reduce((sum, a) => sum + a.primaryBytes, 0) ?? 0;
  const standbyBytes =
    snap?.shardPlan?.assignments.reduce((sum, a) => sum + a.standbyBytes, 0) ?? 0;
  const freeBytes = Math.max(0, totalUsableBytes - primaryBytes - standbyBytes);

  const badge = backupBadge(snap?.shardPlan?.status, snap?.shardPlan?.standbyCoverageRatio ?? 0);

  const ringSlices = [
    { label: 'Model', value: primaryBytes / GB, color: '#8b6cf6' },
    { label: 'Backup', value: standbyBytes / GB, color: '#5b76e8' },
    { label: 'Free', value: freeBytes / GB, color: '#e5a44c' },
  ];

  const totalGbText = `${(totalUsableBytes / GB).toFixed(1)} GB`;

  container.innerHTML = `
    <div class="stack">
      <section class="kpi-grid" aria-label="Swarm summary">
        <div class="kpi-card">
          <div class="kpi-icon">${icons.laptop}</div>
          <div>
            <div class="kpi-label">Devices</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${alivePeers.length}</span>
              <span class="kpi-unit">online</span>
            </div>
          </div>
          <div class="kpi-sub ${snap?.inSwarm ? 'good' : 'muted'}">
            ${snap?.inSwarm ? escapeHtml(snap.swarmName) : 'Not in a swarm'}
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${icons.memory}</div>
          <div>
            <div class="kpi-label">Shared Memory</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${(totalUsableBytes / GB).toFixed(1)}</span>
              <span class="kpi-unit">GB</span>
            </div>
          </div>
          <div class="kpi-sub muted">${escapeHtml(activeModel?.name ?? 'No model')}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${icons.zap}</div>
          <div>
            <div class="kpi-label">Speed</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${latest ? latest.speculativeTps.toFixed(1) : '—'}</span>
              <span class="kpi-unit">tok/s</span>
            </div>
          </div>
          <div class="kpi-sub ${speedup ? 'good' : 'muted'}">
            ${speedup ? `${speedup}x faster` : 'Waiting for data'}
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${icons.signal}</div>
          <div>
            <div class="kpi-label">Ping</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${latest ? latest.avgRttMs.toFixed(0) : '—'}</span>
              <span class="kpi-unit">ms</span>
            </div>
          </div>
          <div class="kpi-sub ${latest && latest.avgRttMs < 40 ? 'good' : 'warn'}">
            ${alivePeers.length > 1 ? 'Local Wi-Fi' : 'Solo device'}
          </div>
        </div>
      </section>

      <section class="two-col">
        <div class="card">
          <div class="card-header">
            <div class="card-title-group">
              <h2 class="card-title">Connected Devices</h2>
            </div>
            <span class="badge ${badge.cls}">${escapeHtml(badge.text)}</span>
          </div>

          ${
            peers.length > 0
              ? `<div class="swarm-nodes-grid">${peers
                  .map((peer) => renderNodeCard(peer, totalLayers))
                  .join('')}</div>`
              : `<div class="empty-box">No devices connected yet. Create or join a swarm to get started.</div>`
          }
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Memory Split</h2>
              <p class="card-subtitle">How shared RAM is used right now</p>
            </div>
          </div>

          <div class="ring-layout">
            <div class="ring-legend">
              ${ringSlices
                .map(
                  (slice) => `
                  <div class="ring-legend-item">
                    <span class="ring-dot" style="background: ${slice.color}"></span>
                    <div>
                      <div class="ring-legend-label">${escapeHtml(slice.label)}</div>
                      <div class="ring-legend-val tabular">${slice.value.toFixed(1)} GB</div>
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>

            ${renderMemoryRingSvg(
              ringSlices,
              totalUsableBytes / GB,
              totalGbText,
              `${alivePeers.length} ${alivePeers.length === 1 ? 'device' : 'devices'}`
            )}
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">All Devices</h2>
          <span class="badge badge-neutral tabular">${peers.length} total</span>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Device</th>
                <th>Chip</th>
                <th>Memory</th>
                <th>Layers</th>
                <th>Ping</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${peers
                .map((peer) => {
                  const mainCount = peer.primaryRange
                    ? Math.max(0, peer.primaryRange.end - peer.primaryRange.start)
                    : 0;
                  const backupCount = peer.standbyRanges.reduce(
                    (sum, r) => sum + Math.max(0, r.end - r.start),
                    0
                  );
                  return `
                    <tr>
                      <td>
                        <div class="table-device-cell">
                          <span class="status-dot ${peerDotClass(peer)}"></span>
                          <span>${escapeHtml(peer.hostname)}</span>
                          ${peer.isLocal ? '<span class="badge badge-accent">You</span>' : ''}
                        </div>
                      </td>
                      <td class="table-muted">${escapeHtml(formatChipName(peer.accelerator))}</td>
                      <td class="tabular">${formatBytesGb(peer.usableMemoryBytes)}</td>
                      <td class="tabular table-muted">${mainCount} main${backupCount > 0 ? ` · ${backupCount} backup` : ''}</td>
                      <td class="tabular table-muted">${peer.isLocal ? 'Local' : `${peer.rttMs.toFixed(0)} ms`}</td>
                      <td>
                        <span class="badge ${peerBadgeClass(peer)}">${escapeHtml(formatStatusLabel(peer.health))}</span>
                      </td>
                      <td style="text-align: right">
                        ${
                          peer.isLocal
                            ? '<span class="table-muted">—</span>'
                            : `<button type="button" class="btn btn-sm btn-secondary" data-toggle-fault="${escapeHtml(peer.nodeId)}">
                                ${peer.faultInjected ? 'Reconnect' : 'Disconnect'}
                              </button>`
                        }
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-toggle-fault]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleFault;
      if (id) void actions.toggleFault(id);
    });
  });
}
