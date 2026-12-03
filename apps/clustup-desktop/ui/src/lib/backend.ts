import { Channel, invoke } from '@tauri-apps/api/core';
import { listen, type UnlistenFn } from '@tauri-apps/api/event';
import {
  GB,
  type CoverageStatus,
  type GuardrailConfig,
  type ModelCatalogEntry,
  type PairingSessionInfo,
  type PeerSnapshot,
  type ShardPlan,
  type SwarmSnapshot,
  type TokenStreamEvent,
} from '../types';

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

const FALLBACK_CATALOG: ModelCatalogEntry[] = [
  {
    id: 'qwen2.5-7b',
    name: 'Qwen2.5-7B',
    tier: 'starter',
    draftModel: 'Qwen2.5-0.5B',
    draftSizeGb: 0.4,
    targetRepoId: 'Qwen/Qwen2.5-7B-Instruct-GGUF',
    targetGgufFile: 'qwen2.5-7b-instruct-q4_k_m.gguf',
    totalLayers: 28,
    targetSizeGb: 4.7,
    kvCacheGbAt4k: 0.45,
    hiddenDim: 3584,
    quantization: 'Q4_K_M',
    recommendedRamLabel: '8–16 GB',
    description: 'Fast everyday model for 2 or more laptops.',
  },
  {
    id: 'qwen2.5-14b',
    name: 'Qwen2.5-14B',
    tier: 'starter',
    draftModel: 'Qwen2.5-0.5B',
    draftSizeGb: 0.4,
    targetRepoId: 'Qwen/Qwen2.5-14B-Instruct-GGUF',
    targetGgufFile: 'qwen2.5-14b-instruct-q4_k_m.gguf',
    totalLayers: 48,
    targetSizeGb: 9.0,
    kvCacheGbAt4k: 0.78,
    hiddenDim: 5120,
    quantization: 'Q4_K_M',
    recommendedRamLabel: '16–24 GB',
    description: 'Balanced model for daily chat and writing across 2–3 laptops.',
  },
  {
    id: 'qwen2.5-32b',
    name: 'Qwen2.5-32B',
    tier: 'dormSwarm',
    draftModel: 'Qwen2.5-1.5B',
    draftSizeGb: 1.1,
    targetRepoId: 'Qwen/Qwen2.5-32B-Instruct-GGUF',
    targetGgufFile: 'qwen2.5-32b-instruct-q4_k_m.gguf',
    totalLayers: 64,
    targetSizeGb: 19.9,
    kvCacheGbAt4k: 1.02,
    hiddenDim: 5120,
    quantization: 'Q4_K_M',
    recommendedRamLabel: '24–50 GB',
    description: 'Strong reasoning model built for 3–4 connected laptops.',
  },
  {
    id: 'qwen2.5-coder-32b',
    name: 'Qwen2.5-Coder-32B',
    tier: 'codingSwarm',
    draftModel: 'Qwen2.5-Coder-1.5B',
    draftSizeGb: 1.1,
    targetRepoId: 'Qwen/Qwen2.5-Coder-32B-Instruct-GGUF',
    targetGgufFile: 'qwen2.5-coder-32b-instruct-q4_k_m.gguf',
    totalLayers: 64,
    targetSizeGb: 19.9,
    kvCacheGbAt4k: 1.02,
    hiddenDim: 5120,
    quantization: 'Q4_K_M',
    recommendedRamLabel: '24–48 GB',
    description: 'Focused on coding and debugging across 3–4 laptops.',
  },
  {
    id: 'llama-3.3-70b',
    name: 'Llama-3.3-70B',
    tier: 'labPowerhouse',
    draftModel: 'Llama-3.2-1B',
    draftSizeGb: 0.8,
    targetRepoId: 'bartowski/Llama-3.3-70B-Instruct-GGUF',
    targetGgufFile: 'Llama-3.3-70B-Instruct-Q4_K_M.gguf',
    totalLayers: 80,
    targetSizeGb: 42.5,
    kvCacheGbAt4k: 1.3,
    hiddenDim: 8192,
    quantization: 'Q4_K_M',
    recommendedRamLabel: '48–96 GB',
    description: 'Large model for 4 or more high-memory devices.',
  },
];

// Preview simulator used only when running the UI outside Tauri.
class BrowserPreviewBackend {
  private state: SwarmSnapshot;
  private listeners = new Set<(snap: SwarmSnapshot) => void>();
  private timer: number | null = null;

  constructor() {
    const now = Date.now();
    this.state = {
      inSwarm: true,
      swarmId: '7f4a9c2e1b8d3056',
      swarmName: 'Dorm Swarm',
      topologyEpoch: 3,
      localListenAddr: '192.168.1.24:51820',
      localLanIps: ['192.168.1.24'],
      localHardware: {
        nodeId: 'a1b2c3d4e5f6070899887766554433221100aabbccddeeff0011223344556677',
        shortId: 'a1b2c3d4',
        hostname: 'MacBook-Pro-M3',
        os: 'macos',
        arch: 'aarch64',
        cpuBrand: 'Apple M3 Pro',
        cpuCores: 12,
        accelerator: { kind: 'metal', deviceName: 'Apple M3 Pro' },
        totalRamBytes: 24 * GB,
        availableRamBytes: 18 * GB,
        usableMemoryBytes: 15.6 * GB,
        measuredBwGbps: 150,
        onBattery: false,
      },
      peers: [
        {
          nodeId: 'a1b2c3d4e5f6070899887766554433221100aabbccddeeff0011223344556677',
          shortId: 'a1b2c3d4',
          hostname: 'MacBook-Pro-M3',
          os: 'macos',
          arch: 'aarch64',
          accelerator: { kind: 'metal', deviceName: 'Apple M3 Pro' },
          addr: '192.168.1.24:51820',
          isLocal: true,
          isFounder: true,
          health: 'alive',
          phi: 0.0,
          rttMs: 0.0,
          totalRamBytes: 24 * GB,
          usableMemoryBytes: 15.6 * GB,
          measuredBwGbps: 150,
          primaryRange: { start: 0, end: 18 },
          standbyRanges: [{ start: 34, end: 48 }],
          faultInjected: false,
          lastSeenMsAgo: 0,
        },
        {
          nodeId: 'b2c3d4e5f6070899887766554433221100aabbccddeeff0011223344556677aa',
          shortId: 'b2c3d4e5',
          hostname: 'Win-RTX4070',
          os: 'windows',
          arch: 'x86_64',
          accelerator: { kind: 'cuda', deviceName: 'RTX 4070', ccMajor: 8, ccMinor: 9 },
          addr: '192.168.1.38:51820',
          isLocal: false,
          isFounder: false,
          health: 'alive',
          phi: 0.14,
          rttMs: 14.2,
          totalRamBytes: 16 * GB,
          usableMemoryBytes: 11.2 * GB,
          measuredBwGbps: 280,
          primaryRange: { start: 18, end: 34 },
          standbyRanges: [{ start: 0, end: 18 }],
          faultInjected: false,
          lastSeenMsAgo: 120,
        },
        {
          nodeId: 'c3d4e5f6070899887766554433221100aabbccddeeff0011223344556677aabb',
          shortId: 'c3d4e5f6',
          hostname: 'ThinkPad-X1',
          os: 'linux',
          arch: 'x86_64',
          accelerator: { kind: 'cpu', simd: 'AVX2' },
          addr: '192.168.1.41:51820',
          isLocal: false,
          isFounder: false,
          health: 'alive',
          phi: 0.21,
          rttMs: 21.8,
          totalRamBytes: 16 * GB,
          usableMemoryBytes: 10.4 * GB,
          measuredBwGbps: 55,
          primaryRange: { start: 34, end: 48 },
          standbyRanges: [{ start: 18, end: 34 }],
          faultInjected: false,
          lastSeenMsAgo: 165,
        },
      ],
      discoveredPeers: [
        {
          nodeIdPrefix: 'd9e8f7a6',
          hostname: 'MacBook-Air-M2',
          swarmId: '7f4a9c2e1b8d3056',
          addr: '192.168.1.52:51820',
          usableMemMb: 10240,
          bwGbps: 95,
          accelerator: 'Apple M2',
          source: 'Wi-Fi',
          lastSeenUnixMs: now,
        },
      ],
      activeModelId: 'qwen2.5-14b',
      shardPlan: null,
      pairing: null,
      guardrails: {
        ramCapPercent: 65,
        pauseOnLowBattery: true,
        batteryThresholdPercent: 20,
        openaiGatewayEnabled: false,
        openaiGatewayPort: 8420,
      },
      failoverHistory: [],
      telemetryHistory: Array.from({ length: 24 }, (_, idx) => {
        const jitter = Math.sin(idx * 0.6) * 3.5;
        return {
          timestampUnixMs: now - (24 - idx) * 1000,
          avgRttMs: +(18.0 + jitter).toFixed(1),
          maxPhi: +(0.22 + Math.abs(jitter) * 0.04).toFixed(2),
          activePeers: 3,
          speculativeTps: +(22.4 - jitter * 0.25).toFixed(1),
          sequentialTps: +(8.9 - jitter * 0.12).toFixed(1),
          acceptanceRate: 0.78,
          activeK: 6,
        };
      }),
    };
    this.recomputePlan();
    this.startTicker();
  }

  private recomputePlan() {
    if (!this.state.inSwarm) {
      this.state.shardPlan = null;
      return;
    }
    const model =
      FALLBACK_CATALOG.find((m) => m.id === this.state.activeModelId) ?? FALLBACK_CATALOG[0];
    const alive = this.state.peers.filter((p) => p.health !== 'dead' && !p.faultInjected);
    const totalLayers = model.totalLayers;
    const perLayer = ((model.targetSizeGb + model.kvCacheGbAt4k) * GB) / totalLayers;
    const totalUsable = alive.reduce((s, p) => s + p.usableMemoryBytes, 0);
    const totalReq = perLayer * totalLayers;

    if (totalUsable < totalReq) {
      this.state.shardPlan = {
        topologyEpoch: this.state.topologyEpoch,
        modelId: model.id,
        totalLayers,
        assignments: [],
        coveredStandbyLayers: 0,
        standbyCoverageRatio: 0,
        status: 'insufficientMemory',
        totalRequiredBytes: totalReq,
        totalUsableBytes: totalUsable,
        deficitBytes: totalReq - totalUsable,
      };
      return;
    }

    let cursor = 0;
    const assignments = alive.map((peer, idx) => {
      const share = peer.usableMemoryBytes / Math.max(1, totalUsable);
      const count =
        idx === alive.length - 1
          ? totalLayers - cursor
          : Math.max(1, Math.round(share * totalLayers));
      const start = cursor;
      const end = Math.min(totalLayers, start + count);
      cursor = end;
      return {
        nodeId: peer.nodeId,
        hostname: peer.hostname,
        primary: { start, end },
        standby: [] as { start: number; end: number }[],
        primaryBytes: (end - start) * perLayer,
        standbyBytes: 0,
        usableBytes: peer.usableMemoryBytes,
      };
    });

    let covered = 0;
    if (assignments.length > 1) {
      const spare = assignments.map((a) =>
        Math.max(0, Math.floor((a.usableBytes - a.primaryBytes) / perLayer))
      );
      for (let i = 0; i < assignments.length; i++) {
        let s = assignments[i].primary.start;
        const e = assignments[i].primary.end;
        for (let step = 1; step < assignments.length && s < e; step++) {
          const cand = (i + step) % assignments.length;
          const take = Math.min(spare[cand], e - s);
          if (take > 0) {
            assignments[cand].standby.push({ start: s, end: s + take });
            assignments[cand].standbyBytes += take * perLayer;
            spare[cand] -= take;
            s += take;
            covered += take;
          }
        }
      }
    }

    const ratio = covered / totalLayers;
    const status: CoverageStatus =
      ratio >= 0.999 ? 'fullHotStandby' : ratio > 0 ? 'partialStandby' : 'zeroRedundancy';

    for (const p of this.state.peers) {
      const a = assignments.find((x) => x.nodeId === p.nodeId);
      p.primaryRange = a ? a.primary : null;
      p.standbyRanges = a ? a.standby : [];
    }

    const plan: ShardPlan = {
      topologyEpoch: this.state.topologyEpoch,
      modelId: model.id,
      totalLayers,
      assignments,
      coveredStandbyLayers: covered,
      standbyCoverageRatio: ratio,
      status,
      totalRequiredBytes: totalReq,
      totalUsableBytes: totalUsable,
      deficitBytes: 0,
    };
    this.state.shardPlan = plan;
  }

  private emit() {
    const clone = structuredClone(this.state);
    for (const fn of this.listeners) fn(clone);
  }

  private startTicker() {
    if (this.timer !== null) return;
    this.timer = window.setInterval(() => {
      if (this.state.pairing && this.state.pairing.expiresInSecs > 0) {
        this.state.pairing.expiresInSecs -= 1;
        if (this.state.pairing.expiresInSecs <= 0) this.state.pairing = null;
      }
      const aliveRemote = this.state.peers.filter((p) => !p.isLocal && !p.faultInjected);
      for (const p of aliveRemote) {
        p.rttMs = Math.max(4, +(p.rttMs + (Math.random() - 0.5) * 2.4).toFixed(1));
        p.phi = +(0.12 + Math.random() * 0.25).toFixed(2);
      }
      const avgRtt =
        aliveRemote.length > 0
          ? +(aliveRemote.reduce((s, p) => s + p.rttMs, 0) / aliveRemote.length).toFixed(1)
          : 0;
      const maxPhi = Math.max(0, ...this.state.peers.map((p) => p.phi));
      const activePeers = this.state.peers.filter((p) => p.health !== 'dead').length;
      const hopRtt = Math.max(4, avgRtt);
      const seqTps = +(1000 / (88 + activePeers * 0.5 * hopRtt + 1.2)).toFixed(1);
      const specTps = +((3.85 * 1000) / (36 + 88 * 1.18 + activePeers * 0.5 * hopRtt + 8.5)).toFixed(1);
      this.state.telemetryHistory = [
        ...this.state.telemetryHistory.slice(-59),
        {
          timestampUnixMs: Date.now(),
          avgRttMs: avgRtt,
          maxPhi,
          activePeers,
          speculativeTps: specTps,
          sequentialTps: seqTps,
          acceptanceRate: 0.78,
          activeK: 6,
        },
      ];
      this.emit();
    }, 1000);
  }

  subscribe(fn: (s: SwarmSnapshot) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getState(): SwarmSnapshot {
    return structuredClone(this.state);
  }

  createSwarm(name: string): SwarmSnapshot {
    this.state.inSwarm = true;
    this.state.swarmId = Math.random().toString(16).slice(2, 18).padEnd(16, '0');
    this.state.swarmName = name.trim() || 'Dorm Swarm';
    this.state.topologyEpoch += 1;
    this.recomputePlan();
    this.emit();
    return this.getState();
  }

  startPairing(): PairingSessionInfo {
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    const token = Array.from({ length: 32 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    this.state.pairing = {
      pin,
      expiresInSecs: 120,
      attemptsRemaining: 5,
      inviteUri: `clustup://${this.state.localListenAddr}?swarm=${this.state.swarmId}&invite=${token}`,
    };
    this.emit();
    return structuredClone(this.state.pairing);
  }

  joinMock(label: string): SwarmSnapshot {
    const id = Math.random().toString(16).slice(2, 10);
    const newPeer: PeerSnapshot = {
      nodeId: id.repeat(8),
      shortId: id,
      hostname: label || `Device-${id.slice(0, 4)}`,
      os: 'linux',
      arch: 'x86_64',
      accelerator: { kind: 'cpu', simd: 'AVX2' },
      addr: `192.168.1.${60 + this.state.peers.length}:51820`,
      isLocal: false,
      isFounder: false,
      health: 'alive',
      phi: 0.15,
      rttMs: 16.5,
      totalRamBytes: 16 * GB,
      usableMemoryBytes: 10.2 * GB,
      measuredBwGbps: 75,
      primaryRange: null,
      standbyRanges: [],
      faultInjected: false,
      lastSeenMsAgo: 80,
    };
    this.state.inSwarm = true;
    this.state.peers.push(newPeer);
    this.state.topologyEpoch += 1;
    this.recomputePlan();
    this.emit();
    return this.getState();
  }

  leaveSwarm(): SwarmSnapshot {
    this.state.inSwarm = false;
    this.state.swarmId = null;
    this.state.swarmName = 'Not Connected';
    this.state.peers = this.state.peers.filter((p) => p.isLocal);
    this.state.pairing = null;
    this.recomputePlan();
    this.emit();
    return this.getState();
  }

  setActiveModel(modelId: string): SwarmSnapshot {
    this.state.activeModelId = modelId;
    this.state.topologyEpoch += 1;
    this.recomputePlan();
    this.emit();
    return this.getState();
  }

  updateGuardrails(cfg: GuardrailConfig): SwarmSnapshot {
    this.state.guardrails = cfg;
    const local = this.state.peers.find((p) => p.isLocal);
    const usable = Math.round(this.state.localHardware.totalRamBytes * (cfg.ramCapPercent / 100));
    this.state.localHardware.usableMemoryBytes = usable;
    if (local) local.usableMemoryBytes = usable;
    this.recomputePlan();
    this.emit();
    return this.getState();
  }

  toggleFault(nodeId: string): SwarmSnapshot {
    const peer = this.state.peers.find((p) => p.nodeId === nodeId);
    if (!peer || peer.isLocal) return this.getState();
    peer.faultInjected = !peer.faultInjected;
    if (peer.faultInjected) {
      peer.health = 'suspect';
      peer.phi = 3.4;
      this.emit();
      window.setTimeout(() => {
        if (!peer.faultInjected) return;
        peer.health = 'dead';
        peer.phi = 11.8;
        this.state.topologyEpoch += 1;
        this.state.failoverHistory.unshift({
          timestampUnixMs: Date.now(),
          tier: 'Backup',
          deadPeer: peer.hostname,
          standbyPeer: this.state.localHardware.hostname,
          recoveryMs: 1410,
          message: `${peer.hostname} went offline — ${this.state.localHardware.hostname} took over its backup layers.`,
        });
        this.recomputePlan();
        this.emit();
      }, 900);
    } else {
      peer.health = 'alive';
      peer.phi = 0.14;
      this.state.topologyEpoch += 1;
      this.recomputePlan();
      this.emit();
    }
    return this.getState();
  }

  async streamDemoChat(prompt: string, onEvent: (ev: TokenStreamEvent) => void): Promise<void> {
    const model =
      FALLBACK_CATALOG.find((m) => m.id === this.state.activeModelId) ?? FALLBACK_CATALOG[0];
    const alive = this.state.peers.filter((p) => p.health !== 'dead' && !p.faultInjected);
    const text = `Running ${model.name} across ${alive.length} connected devices.\n\nYour message "${prompt.slice(0, 64)}" was processed locally over your Wi-Fi swarm. If any device disconnects, another device with backup layers picks up automatically.`;
    const words = text.split(/(?<=\s)/);
    let i = 0;
    let total = 0;
    const t0 = performance.now();
    while (i < words.length) {
      const chunk = words.slice(i, i + 4).join('');
      i += 4;
      total += 4;
      await new Promise((r) => setTimeout(r, 95));
      const elapsed = Math.max(0.08, (performance.now() - t0) / 1000);
      const hopRtts: [string, number][] = alive
        .filter((p) => !p.isLocal)
        .map((p) => [p.hostname, p.rttMs]);
      onEvent({
        kind: 'tokenBatch',
        text: chunk,
        acceptedCount: 3,
        draftK: 6,
        mleAcceptanceRate: 0.79,
        tokPerSec: +(total / elapsed).toFixed(1),
        hopRttsMs: hopRtts,
      });
    }
    const elapsed = Math.max(0.08, (performance.now() - t0) / 1000);
    onEvent({
      kind: 'done',
      totalTokens: total,
      avgTokPerSec: +(total / elapsed).toFixed(1),
      avgAcceptanceRate: 0.79,
      networkHopsCompleted: Math.max(1, alive.length - 1),
    });
  }
}

let previewSingleton: BrowserPreviewBackend | null = null;
function getPreview(): BrowserPreviewBackend {
  if (!previewSingleton) previewSingleton = new BrowserPreviewBackend();
  return previewSingleton;
}

export const backend = {
  async getSwarmState(): Promise<SwarmSnapshot> {
    if (isTauriRuntime()) return invoke<SwarmSnapshot>('get_swarm_state');
    return getPreview().getState();
  },

  async getModelCatalog(): Promise<ModelCatalogEntry[]> {
    if (isTauriRuntime()) return invoke<ModelCatalogEntry[]>('get_model_catalog');
    return FALLBACK_CATALOG;
  },

  async subscribeTelemetry(onSnapshot: (snap: SwarmSnapshot) => void): Promise<UnlistenFn> {
    if (isTauriRuntime()) {
      return listen<SwarmSnapshot>('swarm://telemetry', (ev) => onSnapshot(ev.payload));
    }
    return getPreview().subscribe(onSnapshot);
  },

  async createSwarm(name: string): Promise<SwarmSnapshot> {
    if (isTauriRuntime()) return invoke<SwarmSnapshot>('create_swarm', { name });
    return getPreview().createSwarm(name);
  },

  async startPairingPin(): Promise<PairingSessionInfo> {
    if (isTauriRuntime()) return invoke<PairingSessionInfo>('start_pairing_pin');
    return getPreview().startPairing();
  },

  async joinSwarmPin(addr: string, swarmId: string, pin: string): Promise<SwarmSnapshot> {
    if (isTauriRuntime()) {
      return invoke<SwarmSnapshot>('join_swarm_pin', {
        request: { addr, swarmId, pin },
      });
    }
    return getPreview().joinMock(`Device@${addr}`);
  },

  async joinSwarmLink(uri: string): Promise<SwarmSnapshot> {
    if (isTauriRuntime()) return invoke<SwarmSnapshot>('join_swarm_link', { uri });
    return getPreview().joinMock('Joined-Laptop');
  },

  async leaveSwarm(): Promise<SwarmSnapshot> {
    if (isTauriRuntime()) return invoke<SwarmSnapshot>('leave_swarm');
    return getPreview().leaveSwarm();
  },

  async setActiveModel(modelId: string): Promise<SwarmSnapshot> {
    if (isTauriRuntime()) return invoke<SwarmSnapshot>('set_active_model', { modelId });
    return getPreview().setActiveModel(modelId);
  },

  async updateGuardrails(guardrails: GuardrailConfig): Promise<SwarmSnapshot> {
    if (isTauriRuntime()) return invoke<SwarmSnapshot>('update_guardrails', { guardrails });
    return getPreview().updateGuardrails(guardrails);
  },

  async toggleFaultInjection(nodeId: string): Promise<SwarmSnapshot> {
    if (isTauriRuntime()) return invoke<SwarmSnapshot>('toggle_fault_injection', { nodeId });
    return getPreview().toggleFault(nodeId);
  },

  async chatGenerate(prompt: string, onEvent: (ev: TokenStreamEvent) => void): Promise<void> {
    if (isTauriRuntime()) {
      const channel = new Channel<TokenStreamEvent>();
      channel.onmessage = onEvent;
      await invoke('chat_generate', { request: { prompt }, onEvent: channel });
      return;
    }
    await getPreview().streamDemoChat(prompt, onEvent);
  },
};
