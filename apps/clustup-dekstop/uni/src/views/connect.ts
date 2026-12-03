import { icons } from '../lib/icons';
import { actions, state } from '../lib/state';
import { escapeHtml, formatBytesGb } from '../types';

function syncSliderVars(slider: HTMLInputElement): void {
  slider.style.setProperty('--attr-min', slider.min || '20');
  slider.style.setProperty('--attr-max', slider.max || '85');
  slider.style.setProperty('--control-value', slider.value);
}

export function mountConnectView(container: HTMLElement): void {
  const guardrails = state.snapshot?.guardrails ?? {
    ramCapPercent: 65,
    pauseOnLowBattery: true,
    batteryThresholdPercent: 20,
    openaiGatewayEnabled: false,
    openaiGatewayPort: 8420,
  };

  container.innerHTML = `
    <div class="equal-grid">
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Host a Swarm</h2>
            <p class="card-subtitle">Start a room on your Wi-Fi so other devices can join.</p>
          </div>
        </div>

        <form id="host-swarm-form" class="input-row">
          <label for="swarm-name-input" class="sr-only">Swarm Name</label>
          <input
            id="swarm-name-input"
            class="input"
            type="text"
            placeholder="Swarm name"
            value="${escapeHtml(state.newSwarmName)}"
          />
          <button id="create-swarm-btn" type="submit" class="btn btn-primary">
            ${icons.plus}
            <span id="create-swarm-label">Create</span>
          </button>
        </form>

        <div id="active-swarm-slot"></div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Nearby Devices</h2>
            <p class="card-subtitle">Devices found automatically on your Wi-Fi</p>
          </div>
          <span class="badge badge-neutral">Wi-Fi</span>
        </div>

        <div id="discovered-peers-slot" class="discovered-list"></div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Join a Swarm</h2>
            <p class="card-subtitle">Enter the host's 6-digit PIN or paste an invite link.</p>
          </div>
        </div>

        <form id="join-pin-form" class="stack" style="gap: 12px">
          <div class="form-grid-2">
            <div class="field">
              <label for="join-addr" class="field-label">Host Address</label>
              <input
                id="join-addr"
                class="input mono"
                type="text"
                placeholder="192.168.1.24:51820"
                value="${escapeHtml(state.joinAddr)}"
              />
            </div>
            <div class="field">
              <label for="join-swarm-id" class="field-label">Swarm ID</label>
              <input
                id="join-swarm-id"
                class="input mono"
                type="text"
                placeholder="7f4a9c2e1b8d3056"
                value="${escapeHtml(state.joinSwarmId)}"
              />
            </div>
          </div>

          <div class="input-row" style="align-items: flex-end">
            <div class="field" style="flex: 1">
              <label for="join-pin" class="field-label">6-Digit PIN</label>
              <input
                id="join-pin"
                class="input mono"
                type="text"
                inputmode="numeric"
                maxlength="6"
                placeholder="482910"
                value="${escapeHtml(state.joinPin)}"
              />
            </div>
            <button id="join-pin-btn" type="submit" class="btn btn-primary">Join</button>
          </div>
        </form>

        <div class="divider-label">or use invite link</div>

        <form id="join-uri-form" class="input-row">
          <label for="join-uri" class="sr-only">Invite Link</label>
          <input
            id="join-uri"
            class="input mono"
            type="text"
            placeholder="clustup://..."
            value="${escapeHtml(state.joinUri)}"
          />
          <button id="join-uri-btn" type="submit" class="btn btn-secondary">Connect</button>
        </form>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Device Limits</h2>
            <p class="card-subtitle">Control how much this laptop shares</p>
          </div>
        </div>

        <div class="stack" style="gap: 14px">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px">
              <label for="ram-cap-slider" style="font-weight: 500">Memory Limit</label>
              <span id="ram-cap-readout" class="tabular" style="color: var(--accent-text)"></span>
            </div>
            <input
              id="ram-cap-slider"
              class="range-slider"
              type="range"
              min="20"
              max="85"
              step="5"
              value="${guardrails.ramCapPercent}"
            />
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted)">
              <span>20%</span>
              <span>50%</span>
              <span>85%</span>
            </div>
          </div>

          <label class="setting-row" for="battery-switch">
            <div>
              <div class="setting-title">Pause on low battery</div>
              <div class="setting-sub">Stops sharing below ${guardrails.batteryThresholdPercent}% charge</div>
            </div>
            <input
              id="battery-switch"
              type="checkbox"
              switch
              ${guardrails.pauseOnLowBattery ? 'checked' : ''}
            />
          </label>

          <label class="setting-row" for="api-switch">
            <div>
              <div class="setting-title">Local API</div>
              <div class="setting-sub mono">localhost:${guardrails.openaiGatewayPort}/v1</div>
            </div>
            <input
              id="api-switch"
              type="checkbox"
              switch
              ${guardrails.openaiGatewayEnabled ? 'checked' : ''}
            />
          </label>
        </div>
      </section>
    </div>
  `;

  // Wire form events
  const swarmNameInput = container.querySelector<HTMLInputElement>('#swarm-name-input')!;
  const joinAddrInput = container.querySelector<HTMLInputElement>('#join-addr')!;
  const joinSwarmIdInput = container.querySelector<HTMLInputElement>('#join-swarm-id')!;
  const joinPinInput = container.querySelector<HTMLInputElement>('#join-pin')!;
  const joinUriInput = container.querySelector<HTMLInputElement>('#join-uri')!;
  const ramSlider = container.querySelector<HTMLInputElement>('#ram-cap-slider')!;
  const batterySwitch = container.querySelector<HTMLInputElement>('#battery-switch')!;
  const apiSwitch = container.querySelector<HTMLInputElement>('#api-switch')!;

  syncSliderVars(ramSlider);

  swarmNameInput.addEventListener('input', () => {
    state.newSwarmName = swarmNameInput.value;
  });

  container.querySelector('#host-swarm-form')!.addEventListener('submit', (e) => {
    e.preventDefault();
    void actions.createSwarm(state.newSwarmName);
  });

  const syncJoinButtons = () => {
    const pinBtn = container.querySelector<HTMLButtonElement>('#join-pin-btn');
    const uriBtn = container.querySelector<HTMLButtonElement>('#join-uri-btn');
    if (pinBtn) {
      pinBtn.disabled =
        state.busy || !state.joinAddr.trim() || !state.joinSwarmId.trim() || state.joinPin.length !== 6;
    }
    if (uriBtn) {
      uriBtn.disabled = state.busy || !state.joinUri.trim();
    }
  };

  joinAddrInput.addEventListener('input', () => {
    state.joinAddr = joinAddrInput.value;
    syncJoinButtons();
  });
  joinSwarmIdInput.addEventListener('input', () => {
    state.joinSwarmId = joinSwarmIdInput.value;
    syncJoinButtons();
  });
  joinPinInput.addEventListener('input', () => {
    joinPinInput.value = joinPinInput.value.replace(/\D/g, '').slice(0, 6);
    state.joinPin = joinPinInput.value;
    syncJoinButtons();
  });
  joinUriInput.addEventListener('input', () => {
    state.joinUri = joinUriInput.value;
    syncJoinButtons();
  });

  container.querySelector('#join-pin-form')!.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.joinAddr.trim() || !state.joinSwarmId.trim() || state.joinPin.length !== 6) return;
    void actions.joinByPin(state.joinAddr.trim(), state.joinSwarmId.trim(), state.joinPin.trim());
  });

  container.querySelector('#join-uri-form')!.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.joinUri.trim()) return;
    void actions.joinByLink(state.joinUri.trim());
  });

  ramSlider.addEventListener('input', () => {
    syncSliderVars(ramSlider);
    const current = state.snapshot?.guardrails;
    if (!current) return;
    const nextPercent = Number(ramSlider.value);
    ramSlider.setAttribute('aria-valuetext', `${nextPercent}%`);
    void actions.updateGuardrails({ ...current, ramCapPercent: nextPercent });
  });

  batterySwitch.addEventListener('change', () => {
    const current = state.snapshot?.guardrails;
    if (!current) return;
    void actions.updateGuardrails({ ...current, pauseOnLowBattery: batterySwitch.checked });
  });

  apiSwitch.addEventListener('change', () => {
    const current = state.snapshot?.guardrails;
    if (!current) return;
    void actions.updateGuardrails({ ...current, openaiGatewayEnabled: apiSwitch.checked });
  });

  updateConnectView(container);
}

export function updateConnectView(container: HTMLElement): void {
  const snap = state.snapshot;

  const createLabel = container.querySelector('#create-swarm-label');
  const createBtn = container.querySelector<HTMLButtonElement>('#create-swarm-btn');
  if (createLabel) createLabel.textContent = snap?.inSwarm ? 'New Swarm' : 'Create';
  if (createBtn) createBtn.disabled = state.busy;

  // Sync join form inputs only when they aren't focused
  const joinAddrInput = container.querySelector<HTMLInputElement>('#join-addr');
  const joinSwarmIdInput = container.querySelector<HTMLInputElement>('#join-swarm-id');
  if (joinAddrInput && document.activeElement !== joinAddrInput) {
    joinAddrInput.value = state.joinAddr;
  }
  if (joinSwarmIdInput && document.activeElement !== joinSwarmIdInput) {
    joinSwarmIdInput.value = state.joinSwarmId;
  }

  const pinBtn = container.querySelector<HTMLButtonElement>('#join-pin-btn');
  const uriBtn = container.querySelector<HTMLButtonElement>('#join-uri-btn');
  if (pinBtn) {
    pinBtn.disabled =
      state.busy || !state.joinAddr.trim() || !state.joinSwarmId.trim() || state.joinPin.length !== 6;
  }
  if (uriBtn) {
    uriBtn.disabled = state.busy || !state.joinUri.trim();
  }

  // Active swarm box
  const activeSlot = container.querySelector('#active-swarm-slot');
  if (activeSlot) {
    if (snap?.inSwarm) {
      activeSlot.innerHTML = `
        <div class="active-swarm-box">
          <div>
            <div style="font-size: 13px; font-weight: 600">${escapeHtml(snap.swarmName)}</div>
            <div class="mono" style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px">
              ${escapeHtml(snap.localListenAddr)}
            </div>
          </div>
          <div style="display: flex; gap: 8px">
            <button type="button" class="btn btn-sm btn-secondary" id="connect-show-pin">PIN &amp; QR</button>
            <button type="button" class="btn btn-sm btn-danger-soft" id="connect-leave-btn">Leave</button>
          </div>
        </div>
      `;
      activeSlot.querySelector('#connect-show-pin')?.addEventListener('click', () => {
        void actions.startPairing();
      });
      activeSlot.querySelector('#connect-leave-btn')?.addEventListener('click', () => {
        void actions.leaveSwarm();
      });
    } else {
      activeSlot.innerHTML = '';
    }
  }

  // Discovered peers
  const discoveredSlot = container.querySelector('#discovered-peers-slot');
  if (discoveredSlot) {
    const discovered = snap?.discoveredPeers ?? [];
    if (discovered.length === 0) {
      discoveredSlot.innerHTML = `<div class="empty-box">Looking for nearby devices on your Wi-Fi...</div>`;
    } else {
      discoveredSlot.innerHTML = discovered
        .map(
          (peer, idx) => `
          <div class="discovered-item">
            <div style="min-width: 0">
              <div style="font-size: 13px; font-weight: 500">${escapeHtml(peer.hostname)}</div>
              <div class="tabular" style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px">
                ${escapeHtml(peer.addr)} · ${(peer.usableMemMb / 1024).toFixed(1)} GB RAM
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-secondary" data-fill-peer="${idx}">Use</button>
          </div>
        `
        )
        .join('');

      discoveredSlot.querySelectorAll<HTMLButtonElement>('[data-fill-peer]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = discovered[Number(btn.dataset.fillPeer)];
          if (p) actions.fillJoinForm(p.addr, p.swarmId);
        });
      });
    }
  }

  // Guardrails readout
  const readout = container.querySelector('#ram-cap-readout');
  const slider = container.querySelector<HTMLInputElement>('#ram-cap-slider');
  if (readout && snap) {
    readout.textContent = `${snap.guardrails.ramCapPercent}% (${formatBytesGb(
      snap.localHardware.usableMemoryBytes
    )})`;
  }
  if (slider && snap && document.activeElement !== slider) {
    slider.value = String(snap.guardrails.ramCapPercent);
    syncSliderVars(slider);
  }
}
