use clustup_core::HardwareProfile;
use serde::{Deserialize, Serialize};

use crate::crypto::PeerCertBundle;

pub const STREAM_TAG_CONTROL: u8 = 0x02;

/// Class 0 unreliable QUIC datagram heartbeat sent every 250ms (plan.md §7.3.3 & §8.2).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HeartbeatDatagram {
    pub node_id: String,
    pub seq: u64,
    pub sent_timestamp_us: u64,
    pub topology_epoch: u64,
    pub free_memory_mb: u32,
    #[serde(default)]
    pub usable_memory_bytes: u64,
    #[serde(default)]
    pub available_ram_bytes: u64,
    #[serde(default)]
    pub total_ram_bytes: u64,
    #[serde(default)]
    pub on_battery: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GossipPeerEntry {
    pub node_id: String,
    pub hostname: String,
    pub addr: String,
    pub is_founder: bool,
}

/// Class 1/2 reliable control & ring-test RPCs over QUIC bi-streams.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum ControlRequest {
    Hello {
        profile: HardwareProfile,
        listen_port: u16,
        is_founder: bool,
        topology_epoch: u64,
        active_model_id: String,
    },
    PeerGossip {
        peers: Vec<GossipPeerEntry>,
        active_model_id: String,
        topology_epoch: u64,
    },
    RingHopPing {
        session_id: String,
        step_id: u64,
        hop_index: u32,
        payload_bytes: usize,
    },
    ModelChange {
        active_model_id: String,
        topology_epoch: u64,
    },
    Goodbye {
        node_id: String,
    },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum ControlResponse {
    HelloAck {
        profile: HardwareProfile,
        listen_port: u16,
        is_founder: bool,
        topology_epoch: u64,
        active_model_id: String,
        peers: Vec<GossipPeerEntry>,
    },
    Ack {
        ok: bool,
    },
    RingHopAck {
        session_id: String,
        step_id: u64,
        responder_node_id: String,
        responder_hostname: String,
        processing_us: u64,
    },
}

/// Enrollment messages over `ALPN = clustup-enroll/1`.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "mode", rename_all = "camelCase")]
pub enum EnrollStartRequest {
    Spake2Pin {
        swarm_id: String,
        client_spake_msg: Vec<u8>,
    },
    InviteToken {
        swarm_id: String,
        nonce: [u8; 12],
        ciphertext: Vec<u8>,
    },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "status", rename_all = "camelCase")]
pub enum EnrollChallengeResponse {
    Spake2Challenge {
        server_spake_msg: Vec<u8>,
    },
    Approved {
        nonce: [u8; 12],
        ciphertext: Vec<u8>,
    },
    Rejected {
        reason: String,
        attempts_remaining: u8,
    },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnrollEncryptedFinish {
    pub nonce: [u8; 12],
    pub ciphertext: Vec<u8>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnrollClientProof {
    pub node_id: String,
    pub hostname: String,
    pub listen_port: u16,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnrolledSwarmCredentials {
    pub swarm_id: String,
    pub swarm_name: String,
    pub active_model_id: String,
    pub topology_epoch: u64,
    pub cert_bundle: PeerCertBundle,
    pub peers: Vec<GossipPeerEntry>,
}
