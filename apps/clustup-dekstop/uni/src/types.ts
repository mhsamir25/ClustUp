export type AcceleratorKind =
  | { kind: 'metal'; deviceName?: string; device_name?: string }
  | { kind: 'cuda'; deviceName?: string; device_name?: string; ccMajor?: number; ccMinor?: number }
  | { kind: 'cpu'; simd?: string };

export interface HardwareProfile {
  nodeId: string;
  shortId: string;
  hostname: string;
  os: string;
  arch: string;
  cpuBrand: string;
  cpuCores: number;
  accelerator: AcceleratorKind;
  totalRamBytes: number;
  availableRamBytes: number;
  usableMemoryBytes: number;
  measuredBwGbps: number;
  onBattery: boolean;
}

export type PeerHealthState = 'alive' | 'suspect' | 'dead';

export interface LayerRange {
  start: number;
  end: number;
}

export interface PeerSnapshot {
  nodeId: string;
  shortId: string;
  hostname: string;
  os: string;
  arch: string;
  accelerator: AcceleratorKind;
  addr: string;
  isLocal: boolean;
  isFounder: boolean;
  health: PeerHealthState;
  phi: number;
  rttMs: number;
  totalRamBytes: number;
  usableMemoryBytes: number;
  measuredBwGbps: number;
  primaryRange: LayerRange | null;
  standbyRanges: LayerRange[];
  faultInjected: boolean;
  lastSeenMsAgo: number;
}

export interface DiscoveredPeer {
  nodeIdPrefix: string;
  hostname: string;
  swarmId: string;
  addr: string;
  usableMemMb: number;
  bwGbps: number;
  accelerator: string;
  source: string;
  lastSeenUnixMs: number;
}

export interface GuardrailConfig {
  ramCapPercent: number;
  pauseOnLowBattery: boolean;
  batteryThresholdPercent: number;
  openaiGatewayEnabled: boolean;
  openaiGatewayPort: number;
}

export interface PairingSessionInfo {
  pin: string;
  expiresInSecs: number;
  attemptsRemaining: number;
  inviteUri: string;
}

export interface LayerAssignment {
  nodeId: string;
  hostname: string;
  primary: LayerRange;
  standby: LayerRange[];
  primaryBytes: number;
  standbyBytes: number;
  usableBytes: number;
}

export type CoverageStatus =
  | 'fullHotStandby'
  | 'partialStandby'
  | 'zeroRedundancy'
  | 'insufficientMemory';

export interface ShardPlan {
  topologyEpoch: number;
  modelId: string;
  totalLayers: number;
  assignments: LayerAssignment[];
  coveredStandbyLayers: number;
  standbyCoverageRatio: number;
  status: CoverageStatus;
  totalRequiredBytes: number;
  totalUsableBytes: number;
  deficitBytes: number;
}

export interface FailoverLogEntry {
  timestampUnixMs: number;
  tier: string;
  deadPeer: string;
  standbyPeer: string;
  recoveryMs: number;
  message: string;
}

export interface TelemetryPoint {
  timestampUnixMs: number;
  avgRttMs: number;
  maxPhi: number;
  activePeers: number;
  speculativeTps: number;
  sequentialTps: number;
  acceptanceRate: number;
  activeK: number;
}

export interface SwarmSnapshot {
  inSwarm: boolean;
  swarmId: string | null;
  swarmName: string;
  topologyEpoch: number;
  localListenAddr: string;
  localLanIps: string[];
  localHardware: HardwareProfile;
  peers: PeerSnapshot[];
  discoveredPeers: DiscoveredPeer[];
  activeModelId: string;
  shardPlan: ShardPlan | null;
  pairing: PairingSessionInfo | null;
  guardrails: GuardrailConfig;
  failoverHistory: FailoverLogEntry[];
  telemetryHistory: TelemetryPoint[];
}

export interface ModelCatalogEntry {
  id: string;
  name: string;
  tier: 'starter' | 'dormSwarm' | 'codingSwarm' | 'labPowerhouse';
  draftModel: string;
  draftSizeGb: number;
  targetRepoId: string;
  targetGgufFile: string;
  totalLayers: number;
  targetSizeGb: number;
  kvCacheGbAt4k: number;
  hiddenDim: number;
  quantization: string;
  recommendedRamLabel: string;
  description: string;
}

export type TokenStreamEvent =
  | {
      kind: 'tokenBatch';
      text: string;
      acceptedCount: number;
      draftK: number;
      mleAcceptanceRate: number;
      tokPerSec: number;
      hopRttsMs: [string, number][];
    }
  | {
      kind: 'failover';
      deadPeer: string;
      standbyPeer: string;
      recoveryMs: number;
      tier: string;
    }
  | { kind: 'insufficientMemory'; missingMb: number }
  | {
      kind: 'done';
      totalTokens: number;
      avgTokPerSec: number;
      avgAcceptanceRate: number;
      networkHopsCompleted: number;
    };

export type ActiveTab = 'swarm' | 'chat' | 'connect' | 'models' | 'stats';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  metrics?: {
    tokPerSec: number;
    devices: number;
  };
  failoverBanner?: string | null;
}

export const GB = 1024 ** 3;

export function formatBytesGb(bytes: number): string {
  return `${(bytes / GB).toFixed(1)} GB`;
}

export function formatChipName(acc: AcceleratorKind | null | undefined): string {
  if (!acc) return 'CPU';
  if (acc.kind === 'metal') return acc.deviceName || acc.device_name || 'Apple Silicon';
  if (acc.kind === 'cuda') return acc.deviceName || acc.device_name || 'NVIDIA GPU';
  return 'CPU';
}

export function formatStatusLabel(health: PeerHealthState): string {
  if (health === 'alive') return 'Online';
  if (health === 'suspect') return 'Slow';
  return 'Offline';
}

const SIMPLE_MODEL_SUMMARY: Record<string, string> = {
  'qwen2.5-7b': 'Fast everyday model for 2 or more laptops.',
  'qwen2.5-14b': 'Balanced model for daily chat and writing across 2–3 laptops.',
  'qwen2.5-32b': 'Strong reasoning model built for 3–4 connected laptops.',
  'qwen2.5-coder-32b': 'Focused on coding and debugging across 3–4 laptops.',
  'llama-3.3-70b': 'Large model for 4 or more high-memory devices.',
};

export function simpleModelDescription(model: ModelCatalogEntry): string {
  return SIMPLE_MODEL_SUMMARY[model.id] ?? `${model.recommendedRamLabel} · ${model.totalLayers} layers`;
}

export function escapeHtml(input: string | null | undefined): string {
  return String(input ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
