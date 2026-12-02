use serde::{Deserialize, Serialize};
use std::net::SocketAddr;

use crate::planner::{LayerRange, ShardPlan};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(tag = "kind", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum AcceleratorKind {
    Metal { device_name: String },
    Cuda { device_name: String, cc_major: u32, cc_minor: u32 },
    Cpu { simd: String },
}

impl AcceleratorKind {
    pub fn short_tag(&self) -> &'static str {
        match self {
            AcceleratorKind::Metal { .. } => "metal",
            AcceleratorKind::Cuda { .. } => "cuda",
            AcceleratorKind::Cpu { .. } => "cpu",
        }
    }

    pub fn display_badge(&self) -> String {
        match self {
            AcceleratorKind::Metal { device_name } => format!("{device_name} Metal"),
            AcceleratorKind::Cuda { device_name, .. } => format!("{device_name} CUDA"),
            AcceleratorKind::Cpu { simd } => format!("CPU {simd}"),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HardwareProfile {
    pub node_id: String, // 64-char hex Ed25519 public key
    pub short_id: String, // First 8 hex chars
    pub hostname: String,
    pub os: String,      // "macos" | "windows" | "linux"
    pub arch: String,    // "aarch64" | "x86_64"
    pub cpu_brand: String,
    pub cpu_cores: usize,
    pub accelerator: AcceleratorKind,
    pub total_ram_bytes: u64,
    pub available_ram_bytes: u64,
    pub usable_memory_bytes: u64,
    pub measured_bw_gbps: f32,
    pub on_battery: bool,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum PeerHealthState {
    Alive,
    Suspect,
    Dead,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PeerSnapshot {
    pub node_id: String,
    pub short_id: String,
    pub hostname: String,
    pub os: String,
    pub arch: String,
    pub accelerator: AcceleratorKind,
    pub addr: String,
    pub is_local: bool,
    pub is_founder: bool,
    pub health: PeerHealthState,
    pub phi: f64,
    pub rtt_ms: f64,
    pub total_ram_bytes: u64,
    pub usable_memory_bytes: u64,
    pub measured_bw_gbps: f32,
    pub primary_range: Option<LayerRange>,
    pub standby_ranges: Vec<LayerRange>,
    pub fault_injected: bool,
    pub last_seen_ms_ago: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DiscoveredPeer {
    pub node_id_prefix: String,
    pub hostname: String,
    pub swarm_id: String,
    pub addr: SocketAddr,
    pub usable_mem_mb: u64,
    pub bw_gbps: f32,
    pub accelerator: String,
    pub source: String, // "mdns" | "udp_broadcast" | "direct"
    pub last_seen_unix_ms: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GuardrailConfig {
    pub ram_cap_percent: u8,         // 20..=85
    pub pause_on_low_battery: bool,
    pub battery_threshold_percent: u8,
    pub openai_gateway_enabled: bool,
    pub openai_gateway_port: u16,
}

impl Default for GuardrailConfig {
    fn default() -> Self {
        Self {
            ram_cap_percent: 65,
            pause_on_low_battery: true,
            battery_threshold_percent: 20,
            openai_gateway_enabled: false,
            openai_gateway_port: 8420,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PairingSessionInfo {
    pub pin: String,
    pub expires_in_secs: u64,
    pub attempts_remaining: u8,
    pub invite_uri: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FailoverLogEntry {
    pub timestamp_unix_ms: u64,
    pub tier: String, // "Tier-1 Hot Standby" | "Tier-2 Warm Re-Plan" | "Tier-3 Degradation"
    pub dead_peer: String,
    pub standby_peer: String,
    pub recovery_ms: u64,
    pub message: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TelemetryPoint {
    pub timestamp_unix_ms: u64,
    pub avg_rtt_ms: f64,
    pub max_phi: f64,
    pub active_peers: usize,
    pub speculative_tps: f64,
    pub sequential_tps: f64,
    pub acceptance_rate: f64,
    pub active_k: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SwarmSnapshot {
    pub in_swarm: bool,
    pub swarm_id: Option<String>,
    pub swarm_name: String,
    pub topology_epoch: u64,
    pub local_listen_addr: String,
    pub local_lan_ips: Vec<String>,
    pub local_hardware: HardwareProfile,
    pub peers: Vec<PeerSnapshot>,
    pub discovered_peers: Vec<DiscoveredPeer>,
    pub active_model_id: String,
    pub shard_plan: Option<ShardPlan>,
    pub pairing: Option<PairingSessionInfo>,
    pub guardrails: GuardrailConfig,
    pub failover_history: Vec<FailoverLogEntry>,
    pub telemetry_history: Vec<TelemetryPoint>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum TokenStreamEvent {
    #[serde(rename_all = "camelCase")]
    TokenBatch {
        text: String,
        accepted_count: u32,
        draft_k: u32,
        mle_acceptance_rate: f64,
        tok_per_sec: f64,
        hop_rtts_ms: Vec<(String, f64)>,
    },
    #[serde(rename_all = "camelCase")]
    Failover {
        dead_peer: String,
        standby_peer: String,
        recovery_ms: u64,
        tier: String,
    },
    #[serde(rename_all = "camelCase")]
    InsufficientMemory { missing_mb: u64 },
    #[serde(rename_all = "camelCase")]
    Done {
        total_tokens: u32,
        avg_tok_per_sec: f64,
        avg_acceptance_rate: f64,
        network_hops_completed: u32,
    },
}
