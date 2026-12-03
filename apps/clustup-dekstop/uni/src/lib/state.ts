import { backend, isTauriRuntime } from './backend';
import type {
  ActiveTab,
  ChatMessage,
  GuardrailConfig,
  ModelCatalogEntry,
  SwarmSnapshot,
} from '../types';

export interface AppState {
  snapshot: SwarmSnapshot | null;
  catalog: ModelCatalogEntry[];
  activeTab: ActiveTab;
  isNativeTauri: boolean;
  errorToast: string | null;
  busy: boolean;
  pairingDialogOpen: boolean;

  // Chat
  messages: ChatMessage[];
  streaming: boolean;
  liveTokPerSec: number;
  failoverBanner: string | null;

  // View-local persisted fields so telemetry ticks never wipe user input
  newSwarmName: string;
  joinAddr: string;
  joinSwarmId: string;
  joinPin: string;
  joinUri: string;
  droppedFile: string | null;
  showStandardBaseline: boolean;
}

type Listener = (reason: 'full' | 'telemetry' | 'chat') => void;

const listeners = new Set<Listener>();

export const state: AppState = {
  snapshot: null,
  catalog: [],
  activeTab: 'swarm',
  isNativeTauri: isTauriRuntime(),
  errorToast: null,
  busy: false,
  pairingDialogOpen: false,

  messages: [],
  streaming: false,
  liveTokPerSec: 0,
  failoverBanner: null,

  newSwarmName: 'Dorm Swarm',
  joinAddr: '',
  joinSwarmId: '',
  joinPin: '',
  joinUri: '',
  droppedFile: null,
  showStandardBaseline: true,
};

function notify(reason: 'full' | 'telemetry' | 'chat' = 'full') {
  for (const fn of listeners) {
    try {
      fn(reason);
    } catch (err) {
      console.error('UI render error:', err);
    }
  }
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const actions = {
  async init(): Promise<() => void> {
    try {
      const [snapshot, catalog] = await Promise.all([
        backend.getSwarmState(),
        backend.getModelCatalog(),
      ]);
      state.snapshot = snapshot;
      state.catalog = catalog;
      notify('full');
    } catch (err) {
      state.errorToast = String(err);
      notify('full');
    }

    return backend.subscribeTelemetry((snapshot) => {
      state.snapshot = snapshot;
      notify('telemetry');
    });
  },

  setActiveTab(tab: ActiveTab) {
    if (state.activeTab === tab) return;
    state.activeTab = tab;
    notify('full');
  },

  setPairingDialogOpen(open: boolean) {
    if (state.pairingDialogOpen === open) return;
    state.pairingDialogOpen = open;
    notify('full');
  },

  clearError() {
    state.errorToast = null;
    notify('full');
  },

  setDroppedFile(label: string | null) {
    state.droppedFile = label;
    notify('full');
  },

  setShowStandardBaseline(show: boolean) {
    state.showStandardBaseline = show;
    notify('full');
  },

  fillJoinForm(addr: string, swarmId: string) {
    state.joinAddr = addr;
    state.joinSwarmId = swarmId;
    notify('full');
  },

  async createSwarm(name: string) {
    state.busy = true;
    state.errorToast = null;
    notify('full');
    try {
      state.snapshot = await backend.createSwarm(name);
    } catch (err) {
      state.errorToast = String(err);
    } finally {
      state.busy = false;
      notify('full');
    }
  },

  async startPairing() {
    state.busy = true;
    state.errorToast = null;
    notify('full');
    try {
      await backend.startPairingPin();
      state.snapshot = await backend.getSwarmState();
      state.pairingDialogOpen = true;
    } catch (err) {
      state.errorToast = String(err);
    } finally {
      state.busy = false;
      notify('full');
    }
  },

  async joinByPin(addr: string, swarmId: string, pin: string) {
    state.busy = true;
    state.errorToast = null;
    notify('full');
    try {
      state.snapshot = await backend.joinSwarmPin(addr, swarmId, pin);
      state.joinPin = '';
      state.activeTab = 'swarm';
    } catch (err) {
      state.errorToast = String(err);
    } finally {
      state.busy = false;
      notify('full');
    }
  },

  async joinByLink(uri: string) {
    state.busy = true;
    state.errorToast = null;
    notify('full');
    try {
      state.snapshot = await backend.joinSwarmLink(uri);
      state.joinUri = '';
      state.activeTab = 'swarm';
    } catch (err) {
      state.errorToast = String(err);
    } finally {
      state.busy = false;
      notify('full');
    }
  },

  async leaveSwarm() {
    state.busy = true;
    state.errorToast = null;
    notify('full');
    try {
      state.snapshot = await backend.leaveSwarm();
    } catch (err) {
      state.errorToast = String(err);
    } finally {
      state.busy = false;
      notify('full');
    }
  },

  async selectModel(modelId: string) {
    state.busy = true;
    state.errorToast = null;
    notify('full');
    try {
      state.snapshot = await backend.setActiveModel(modelId);
    } catch (err) {
      state.errorToast = String(err);
    } finally {
      state.busy = false;
      notify('full');
    }
  },

  async updateGuardrails(cfg: GuardrailConfig) {
    try {
      state.snapshot = await backend.updateGuardrails(cfg);
      notify('telemetry');
    } catch (err) {
      state.errorToast = String(err);
      notify('full');
    }
  },

  async toggleFault(nodeId: string) {
    try {
      state.snapshot = await backend.toggleFaultInjection(nodeId);
      notify('full');
    } catch (err) {
      state.errorToast = String(err);
      notify('full');
    }
  },

  async sendChatPrompt(prompt: string) {
    const trimmed = prompt.trim();
    if (!trimmed || state.streaming) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: Date.now(),
    };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
      failoverBanner: null,
    };

    state.messages = [...state.messages, userMsg, assistantMsg];
    state.streaming = true;
    state.failoverBanner = null;
    notify('chat');

    const activeDevices =
      state.snapshot?.peers.filter((p) => p.health !== 'dead').length ?? 1;

    try {
      await backend.chatGenerate(trimmed, (ev) => {
        const target = state.messages.find((m) => m.id === assistantId);
        if (!target) return;

        if (ev.kind === 'tokenBatch') {
          state.liveTokPerSec = ev.tokPerSec;
          target.content += ev.text;
          target.metrics = {
            tokPerSec: ev.tokPerSec,
            devices: activeDevices,
          };
          notify('chat');
        } else if (ev.kind === 'failover') {
          const msg = `${ev.deadPeer} went offline — switched to ${ev.standbyPeer} in ${(ev.recoveryMs / 1000).toFixed(1)}s`;
          state.failoverBanner = msg;
          target.failoverBanner = msg;
          notify('chat');
        } else if (ev.kind === 'done') {
          state.streaming = false;
          state.liveTokPerSec = ev.avgTokPerSec;
          target.metrics = {
            tokPerSec: ev.avgTokPerSec,
            devices: activeDevices,
          };
          notify('chat');
        }
      });
    } catch (err) {
      state.streaming = false;
      state.errorToast = String(err);
      notify('full');
    }
  },
};
