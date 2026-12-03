import './styles.css';
import { icons } from './lib/icons';
import { actions, state, subscribe } from './lib/state';
import { escapeHtml, type ActiveTab } from './types';
import { mountChatView, updateChatView } from './views/chat';
import { mountConnectView, updateConnectView } from './views/connect';
import { renderModelsView } from './views/models';
import { mountPairingModal, updatePairingModal } from './views/pairingModal';
import { renderStatsView } from './views/stats';
import { renderSwarmView } from './views/swarm';

// Load switch polyfill only when native `<input type="checkbox" switch>` is unsupported (Modern Web Guidance)
if (!('switch' in HTMLInputElement.prototype)) {
  void import('input-switch-polyfill/input-switch-polyfill.css');
  void import('input-switch-polyfill');
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: string }[] = [
  { id: 'swarm', label: 'Swarm', icon: icons.grid },
  { id: 'chat', label: 'Chat', icon: icons.chat },
  { id: 'connect', label: 'Connect', icon: icons.connect },
  { id: 'models', label: 'Models', icon: icons.models },
  { id: 'stats', label: 'Stats', icon: icons.stats },
];

const TAB_TITLES: Record<ActiveTab, string> = {
  swarm: 'Swarm',
  chat: 'Chat',
  connect: 'Connect',
  models: 'Models',
  stats: 'Stats',
};

const appRoot = document.getElementById('app')!;

appRoot.innerHTML = `
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-mark">${icons.logo}</div>
      <span class="brand-name">ClustUp</span>
    </div>

    <nav class="nav-list" aria-label="Main navigation">
      ${NAV_ITEMS.map(
        (item) => `
        <button type="button" class="nav-item" data-tab="${item.id}">
          <span class="nav-icon-box">${item.icon}</span>
          <span class="nav-label">${item.label}</span>
        </button>
      `
      ).join('')}
    </nav>

    <div class="sidebar-footer">
      <div class="device-mini">
        <span id="sidebar-status-dot" class="status-dot idle"></span>
        <div class="device-mini-info">
          <div id="sidebar-device-name" class="device-mini-name">This Device</div>
          <div id="sidebar-device-sub" class="device-mini-sub">Starting...</div>
        </div>
      </div>
    </div>
  </aside>

  <main class="main-area">
    <header class="topbar">
      <div class="topbar-left">
        <h1 id="page-title" class="page-title">Swarm</h1>
        <span id="topbar-swarm-pill" class="swarm-pill">
          <span id="topbar-dot" class="status-dot idle"></span>
          <span id="topbar-swarm-name">Solo</span>
        </span>
      </div>

      <div class="topbar-actions">
        <button type="button" id="topbar-model-btn" class="model-chip">
          ${icons.models}
          <span id="topbar-model-name">Qwen2.5-14B</span>
        </button>
        <button type="button" id="topbar-action-btn" class="btn btn-primary">
          ${icons.plus}
          <span id="topbar-action-label">Add Device</span>
        </button>
      </div>
    </header>

    <div id="error-slot"></div>
    <div id="view-host" class="view-host scroller"></div>
  </main>

  <dialog id="pairing-dialog" class="modal"></dialog>
`;

const viewHost = document.getElementById('view-host')!;
const errorSlot = document.getElementById('error-slot')!;
const pairingDialog = document.getElementById('pairing-dialog') as HTMLDialogElement;

mountPairingModal(pairingDialog);

// Navigation clicks
appRoot.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab as ActiveTab;
    actions.setActiveTab(tab);
  });
});

document.getElementById('topbar-model-btn')!.addEventListener('click', () => {
  actions.setActiveTab('models');
});

document.getElementById('topbar-action-btn')!.addEventListener('click', () => {
  if (state.snapshot?.inSwarm) {
    void actions.startPairing();
  } else {
    void actions.createSwarm('Dorm Swarm');
  }
});

let mountedTab: ActiveTab | null = null;

function renderChrome(): void {
  const snap = state.snapshot;
  const activeModel = state.catalog.find((m) => m.id === snap?.activeModelId);
  const aliveCount = snap?.peers.filter((p) => p.health !== 'dead').length ?? 0;

  // Nav active state
  appRoot.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    const isActive = btn.dataset.tab === state.activeTab;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-current', isActive ? 'page' : 'false');
  });

  // Topbar
  document.getElementById('page-title')!.textContent = TAB_TITLES[state.activeTab];
  document.getElementById('topbar-dot')!.className = `status-dot ${snap?.inSwarm ? 'online' : 'idle'}`;
  document.getElementById('topbar-swarm-name')!.textContent = snap?.inSwarm
    ? `${snap.swarmName} · ${aliveCount}`
    : 'Not Connected';
  document.getElementById('topbar-model-name')!.textContent =
    activeModel?.name ?? snap?.activeModelId ?? 'Select Model';

  const actionBtn = document.getElementById('topbar-action-btn') as HTMLButtonElement;
  const actionLabel = document.getElementById('topbar-action-label')!;
  actionBtn.disabled = state.busy;
  actionLabel.textContent = snap?.inSwarm ? 'Add Device' : 'Create Swarm';

  // Sidebar footer
  document.getElementById('sidebar-status-dot')!.className = `status-dot ${
    snap?.inSwarm ? 'online' : 'idle'
  }`;
  document.getElementById('sidebar-device-name')!.textContent =
    snap?.localHardware.hostname ?? 'This Device';
  document.getElementById('sidebar-device-sub')!.textContent = state.isNativeTauri
    ? 'Ready'
    : 'Preview';

  // Error banner
  if (state.errorToast) {
    errorSlot.innerHTML = `
      <div class="error-banner" role="alert">
        <div class="error-banner-left">
          ${icons.alert}
          <span>${escapeHtml(state.errorToast)}</span>
        </div>
        <button type="button" class="icon-btn" id="dismiss-error-btn" aria-label="Dismiss">
          ${icons.close}
        </button>
      </div>
    `;
    errorSlot.querySelector('#dismiss-error-btn')?.addEventListener('click', () => {
      actions.clearError();
    });
  } else {
    errorSlot.innerHTML = '';
  }

  // Pairing modal
  updatePairingModal(pairingDialog);
}

function renderActiveView(reason: 'full' | 'telemetry' | 'chat'): void {
  const tabChanged = mountedTab !== state.activeTab;
  viewHost.classList.toggle('chat-mode', state.activeTab === 'chat');

  if (state.activeTab === 'chat') {
    if (tabChanged) {
      mountedTab = 'chat';
      mountChatView(viewHost);
    } else {
      updateChatView(viewHost, reason !== 'telemetry');
    }
    return;
  }

  if (state.activeTab === 'connect') {
    if (tabChanged) {
      mountedTab = 'connect';
      mountConnectView(viewHost);
    } else {
      updateConnectView(viewHost);
    }
    return;
  }

  mountedTab = state.activeTab;
  if (state.activeTab === 'swarm') {
    renderSwarmView(viewHost);
  } else if (state.activeTab === 'models') {
    renderModelsView(viewHost);
  } else if (state.activeTab === 'stats') {
    renderStatsView(viewHost);
  }
}

subscribe((reason) => {
  renderChrome();
  renderActiveView(reason);
});

renderChrome();
renderActiveView('full');
void actions.init();
