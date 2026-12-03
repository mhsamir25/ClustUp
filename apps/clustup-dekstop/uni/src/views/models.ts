import { icons } from '../lib/icons';
import { actions, state } from '../lib/state';
import { escapeHtml, formatBytesGb, GB, simpleModelDescription } from '../types';

export function renderModelsView(container: HTMLElement): void {
  const snap = state.snapshot;
  const alivePeers = snap?.peers.filter((p) => p.health !== 'dead') ?? [];
  const totalBytes = alivePeers.reduce((sum, p) => sum + p.usableMemoryBytes, 0);

  const cardsHtml = state.catalog
    .map((model) => {
      const active = snap?.activeModelId === model.id;
      const reqPrimary = (model.targetSizeGb + model.kvCacheGbAt4k) * GB;
      const reqBackup = reqPrimary * 2 + model.draftSizeGb * GB;
      const fits = totalBytes >= reqPrimary;
      const fullBackup = alivePeers.length > 1 && totalBytes >= reqBackup;

      const statusBadge = !fits
        ? {
            cls: 'badge-red',
            text: `Needs ${((reqPrimary - totalBytes) / GB).toFixed(1)} GB more`,
          }
        : fullBackup
          ? { cls: 'badge-green', text: 'Backup Ready' }
          : { cls: 'badge-accent', text: 'Fits Swarm' };

      const perDeviceGb = (model.targetSizeGb / Math.max(alivePeers.length, 1)).toFixed(1);

      return `
        <article class="model-card ${active ? 'active' : ''}">
          <div>
            <div class="model-card-top">
              <h2 class="model-name">${escapeHtml(model.name)}</h2>
              <span class="badge ${statusBadge.cls}">${escapeHtml(statusBadge.text)}</span>
            </div>
            <p class="model-desc">${escapeHtml(simpleModelDescription(model))}</p>
          </div>

          <div class="model-stats-row tabular">
            <span>Size: <strong>${model.targetSizeGb.toFixed(1)} GB</strong></span>
            <span>Per device: <strong>~${perDeviceGb} GB</strong></span>
            <span>Layers: <strong>${model.totalLayers}</strong></span>
          </div>

          <div class="model-card-bottom">
            <span style="font-size: 12px; color: var(--text-muted)">${escapeHtml(model.recommendedRamLabel)}</span>
            <button
              type="button"
              class="btn btn-sm ${active ? 'btn-success-soft' : 'btn-primary'}"
              data-select-model="${escapeHtml(model.id)}"
              ${active || state.busy ? 'disabled' : ''}
            >
              ${active ? `${icons.check} Active` : 'Select'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  const assignments = snap?.shardPlan?.assignments ?? [];

  container.innerHTML = `
    <div class="stack">
      <div class="models-grid">${cardsHtml}</div>

      ${
        assignments.length > 0
          ? `
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">Model Split</h2>
            <span class="badge badge-neutral tabular">${formatBytesGb(totalBytes)} shared</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Device</th>
                  <th>Main Layers</th>
                  <th>Backup Layers</th>
                  <th>Download</th>
                  <th>Available RAM</th>
                </tr>
              </thead>
              <tbody>
                ${assignments
                  .map(
                    (a) => `
                    <tr>
                      <td style="font-weight: 500">${escapeHtml(a.hostname)}</td>
                      <td class="tabular">${a.primary.end - a.primary.start}</td>
                      <td class="tabular table-muted">
                        ${
                          a.standby.length > 0
                            ? a.standby.reduce((sum, r) => sum + (r.end - r.start), 0)
                            : '—'
                        }
                      </td>
                      <td class="tabular">${formatBytesGb(a.primaryBytes + a.standbyBytes)}</td>
                      <td class="tabular table-muted">${formatBytesGb(a.usableBytes)}</td>
                    </tr>
                  `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>
      `
          : ''
      }

      <section id="gguf-dropzone" class="dropzone">
        <div style="margin-bottom: 6px; color: var(--text-muted)">${icons.upload}</div>
        <div style="font-size: 13px; font-weight: 500; color: var(--text-primary)">
          Drop a local .gguf file to share with your swarm
        </div>
        ${
          state.droppedFile
            ? `<div class="badge badge-accent" style="margin-top: 10px">${escapeHtml(state.droppedFile)}</div>`
            : ''
        }
      </section>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-select-model]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modelId = btn.dataset.selectModel;
      if (modelId) void actions.selectModel(modelId);
    });
  });

  const dropzone = container.querySelector<HTMLElement>('#gguf-dropzone');
  if (dropzone) {
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-over');
    });
    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('drag-over');
    });
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      const file = e.dataTransfer?.files?.[0];
      if (file) {
        actions.setDroppedFile(`${file.name} (${(file.size / GB).toFixed(2)} GB)`);
      }
    });
  }
}
