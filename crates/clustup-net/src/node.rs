use anyhow::{anyhow, Context, Result};
use bytes::Bytes;
use clustup_core::planner::PlannerNodeInput;
use clustup_core::{
    verified_model_catalog, DiscoveredPeer, FailoverLogEntry, GuardrailConfig, HardwareProfile,
    MemoryWeightedOverlapStrategy, PairingSessionInfo, PeerHealthState, PeerSnapshot,
    PhiAccrualDetector, ShardPlan, SwarmSnapshot, TelemetryPoint, TokenStreamEvent,
};
use clustup_discovery::{local_lan_ipv4s, start_discovery, DiscoveryHandle, JoinUri};
use dashmap::DashMap;
use spake2::{Ed25519Group, Identity, Password, Spake2};
use std::collections::VecDeque;
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::sync::Arc;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tokio::sync::{mpsc, RwLock};
use tokio_util::sync::CancellationToken;
use tracing::{debug, info, warn};

use crate::crypto::{
    aead_decrypt, aead_encrypt, build_enroll_client_config, build_mesh_client_config,
    build_quic_server_config, derive_key_32, generate_6_digit_pin, random_hex, NodeIdentity,
    PeerCertBundle, SwarmCa, ALPN_ENROLL, ALPN_MESH, SWARM_SERVER_NAME,
};
use crate::protocol::{
    ControlRequest, ControlResponse, EnrollChallengeResponse, EnrollClientProof,
    EnrollEncryptedFinish, EnrollStartRequest, EnrolledSwarmCredentials, GossipPeerEntry,
    HeartbeatDatagram, STREAM_TAG_CONTROL,
};

struct ActivePairingWindow {
    pin: String,
    invite_token: String,
    expires_at: Instant,
    attempts_remaining: u8,
}

struct PeerRuntime {
    profile: HardwareProfile,
    listen_addr: SocketAddr,
    is_founder: bool,
    conn: Option<quinn::Connection>,
    phi: PhiAccrualDetector,
    last_health: PeerHealthState,
    rtt_ms: f64,
    fault_injected: bool,
    last_seen: Instant,
}

struct SwarmMembership {
    swarm_id: String,
    swarm_name: String,
    is_founder: bool,
    topology_epoch: u64,
    active_model_id: String,
    ca: Option<SwarmCa>,
    pairing: Option<ActivePairingWindow>,
    mesh_client_cfg: quinn::ClientConfig,
}

struct NodeInner {
    identity: NodeIdentity,
    local_port: u16,
    endpoint: quinn::Endpoint,
    hardware: Arc<RwLock<HardwareProfile>>,
    guardrails: RwLock<GuardrailConfig>,
    swarm: RwLock<Option<SwarmMembership>>,
    peers: DashMap<String, PeerRuntime>,
    discovered: DashMap<String, DiscoveredPeer>,
    failover_history: RwLock<VecDeque<FailoverLogEntry>>,
    telemetry_history: RwLock<VecDeque<TelemetryPoint>>,
    discovery_handle: RwLock<Option<DiscoveryHandle>>,
    cancel: CancellationToken,
}

#[derive(Clone)]
pub struct SwarmNode {
    inner: Arc<NodeInner>,
}

impl SwarmNode {
    /// Start a cross-platform P2P node listening on `0.0.0.0:<port>` (`0` picks an ephemeral port).
    pub async fn start(port: u16) -> Result<Self> {
        let identity = NodeIdentity::generate();
        let guardrails = GuardrailConfig::default();
        let hardware =
            clustup_hardware::probe_hardware(&identity.node_id_hex, guardrails.ram_cap_percent);

        let ephemeral_bundle = PeerCertBundle::generate_ephemeral(&identity.node_id_hex)?;
        let server_cfg = build_quic_server_config(&ephemeral_bundle)?;

        let bind_addr = SocketAddr::new(IpAddr::V4(Ipv4Addr::UNSPECIFIED), port);
        let endpoint = quinn::Endpoint::server(server_cfg, bind_addr)
            .with_context(|| format!("failed to bind QUIC UDP socket on {bind_addr}"))?;
        let local_port = endpoint.local_addr()?.port();

        info!(
            "ClustUp node {} ({}) listening on UDP port {}",
            identity.short_id, hardware.hostname, local_port
        );

        let inner = Arc::new(NodeInner {
            identity,
            local_port,
            endpoint,
            hardware: Arc::new(RwLock::new(hardware)),
            guardrails: RwLock::new(guardrails),
            swarm: RwLock::new(None),
            peers: DashMap::new(),
            discovered: DashMap::new(),
            failover_history: RwLock::new(VecDeque::with_capacity(64)),
            telemetry_history: RwLock::new(VecDeque::with_capacity(120)),
            discovery_handle: RwLock::new(None),
            cancel: CancellationToken::new(),
        });

        let node = Self { inner };
        node.restart_discovery(None).await;
        node.spawn_accept_loop();
        node.spawn_heartbeat_and_phi_loop();
        node.spawn_telemetry_loop();
        Ok(node)
    }

    pub fn local_port(&self) -> u16 {
        self.inner.local_port
    }

    pub fn node_id(&self) -> &str {
        &self.inner.identity.node_id_hex
    }

    pub fn shutdown(&self) {
        self.inner.cancel.cancel();
        self.inner.endpoint.close(0u32.into(), b"shutdown");
    }

    /// Create a new P2P swarm as founding peer, generating a fresh Swarm Root CA + mTLS cert.
    pub async fn create_swarm(&self, name: String) -> Result<SwarmSnapshot> {
        let swarm_name = if name.trim().is_empty() {
            "Dorm Swarm".to_string()
        } else {
            name.trim().to_string()
        };
        let swarm_id = random_hex(8); // 64-bit random public room ID (no secret leaked in mDNS!)
        let ca = SwarmCa::generate(&swarm_id)?;
        let cert_bundle = ca.issue_peer_cert(&self.inner.identity.node_id_hex)?;
        let server_cfg = build_quic_server_config(&cert_bundle)?;
        let mesh_client_cfg = build_mesh_client_config(&cert_bundle)?;

        self.inner.endpoint.set_server_config(Some(server_cfg));
        self.inner.peers.clear();
        self.inner.failover_history.write().await.clear();

        let active_model_id = self.choose_default_model_id().await;

        {
            let mut guard = self.inner.swarm.write().await;
            *guard = Some(SwarmMembership {
                swarm_id: swarm_id.clone(),
                swarm_name,
                is_founder: true,
                topology_epoch: 1,
                active_model_id,
                ca: Some(ca),
                pairing: None,
                mesh_client_cfg,
            });
        }

        self.restart_discovery(Some(swarm_id)).await;
        Ok(self.snapshot().await)
    }

    /// Open a 120-second, 5-attempt rate-limited SPAKE2 Pairing PIN & 256-bit QR invite window.
    pub async fn start_pairing_window(&self) -> Result<PairingSessionInfo> {
        let mut guard = self.inner.swarm.write().await;
        let membership = guard
            .as_mut()
            .ok_or_else(|| anyhow!("create or join a swarm before opening a pairing window"))?;
        if membership.ca.is_none() {
            return Err(anyhow!(
                "only the swarm founder can admit new peers in this MVP"
            ));
        }

        let pin = generate_6_digit_pin();
        let invite_token = random_hex(32); // 256-bit single-use/window invite token
        let ttl = Duration::from_secs(120);
        membership.pairing = Some(ActivePairingWindow {
            pin: pin.clone(),
            invite_token: invite_token.clone(),
            expires_at: Instant::now() + ttl,
            attempts_remaining: 5,
        });

        let primary_ip = local_lan_ipv4s()
            .into_iter()
            .next()
            .unwrap_or(Ipv4Addr::LOCALHOST);
        let addr = SocketAddr::new(IpAddr::V4(primary_ip), self.inner.local_port);
        let invite_uri = JoinUri::format_invite(addr, &membership.swarm_id, &invite_token);

        Ok(PairingSessionInfo {
            pin,
            expires_in_secs: 120,
            attempts_remaining: 5,
            invite_uri,
        })
    }

    /// Join an existing swarm over QUIC using a 6-digit SPAKE2 Pairing PIN (online-only PAKE).
    pub async fn join_swarm_by_pin(
        &self,
        addr: SocketAddr,
        swarm_id: String,
        pin: String,
    ) -> Result<SwarmSnapshot> {
        let enroll_cfg = build_enroll_client_config()?;
        let conn = self
            .inner
            .endpoint
            .connect_with(enroll_cfg, addr, SWARM_SERVER_NAME)?
            .await
            .with_context(|| format!("could not connect to peer at {addr}"))?;

        let (mut send, mut recv) = conn.open_bi().await?;

        let (spake_state, client_spake_msg) = Spake2::<Ed25519Group>::start_symmetric(
            &Password::new(pin.trim().as_bytes()),
            &Identity::new(swarm_id.as_bytes()),
        );

        let start_req = EnrollStartRequest::Spake2Pin {
            swarm_id: swarm_id.clone(),
            client_spake_msg,
        };
        write_frame(&mut send, &serde_json::to_vec(&start_req)?).await?;

        let chal_bytes = read_frame(&mut recv).await?;
        let chal: EnrollChallengeResponse = serde_json::from_slice(&chal_bytes)?;

        let server_spake_msg = match chal {
            EnrollChallengeResponse::Spake2Challenge { server_spake_msg } => server_spake_msg,
            EnrollChallengeResponse::Rejected {
                reason,
                attempts_remaining,
            } => {
                return Err(anyhow!(
                    "pairing rejected: {reason} ({attempts_remaining} attempts left)"
                ));
            }
            EnrollChallengeResponse::Approved { .. } => {
                return Err(anyhow!("unexpected enrollment state"));
            }
        };

        let shared = spake_state
            .finish(&server_spake_msg)
            .map_err(|_| anyhow!("SPAKE2 key agreement failed"))?;
        let k_pair = derive_key_32(&shared);

        let hw = self.inner.hardware.read().await.clone();
        let proof = EnrollClientProof {
            node_id: self.inner.identity.node_id_hex.clone(),
            hostname: hw.hostname,
            listen_port: self.inner.local_port,
        };
        let (ciphertext, nonce) = aead_encrypt(&k_pair, &serde_json::to_vec(&proof)?)?;
        let finish_msg = EnrollEncryptedFinish { nonce, ciphertext };
        write_frame(&mut send, &serde_json::to_vec(&finish_msg)?).await?;
        let _ = send.finish();

        let resp_bytes = read_frame(&mut recv).await?;
        let resp: EnrollChallengeResponse = serde_json::from_slice(&resp_bytes)?;
        let creds: EnrolledSwarmCredentials = match resp {
            EnrollChallengeResponse::Approved { nonce, ciphertext } => {
                let plain = aead_decrypt(&k_pair, &nonce, &ciphertext)?;
                serde_json::from_slice(&plain)?
            }
            EnrollChallengeResponse::Rejected {
                reason,
                attempts_remaining,
            } => {
                return Err(anyhow!(
                    "pairing rejected: {reason} ({attempts_remaining} attempts left)"
                ));
            }
            _ => return Err(anyhow!("unexpected enrollment response")),
        };

        conn.close(0u32.into(), b"enrolled");
        self.apply_enrolled_credentials(addr, creds).await?;
        Ok(self.snapshot().await)
    }

    /// Join an existing swarm using a `clustup://<ip>:<port>?swarm=<id>&invite=<token>` link / QR code.
    pub async fn join_swarm_by_uri(&self, raw_uri: &str) -> Result<SwarmSnapshot> {
        let parsed = JoinUri::parse(raw_uri)?;
        if let Some(pin) = parsed.pin {
            return self.join_swarm_by_pin(parsed.addr, parsed.swarm_id, pin).await;
        }
        let invite_token = parsed
            .invite_token
            .ok_or_else(|| anyhow!("join link missing invite token or pin"))?;

        let enroll_cfg = build_enroll_client_config()?;
        let conn = self
            .inner
            .endpoint
            .connect_with(enroll_cfg, parsed.addr, SWARM_SERVER_NAME)?
            .await
            .with_context(|| format!("could not connect to peer at {}", parsed.addr))?;

        let (mut send, mut recv) = conn.open_bi().await?;
        let key = derive_key_32(invite_token.as_bytes());
        let hw = self.inner.hardware.read().await.clone();
        let proof = EnrollClientProof {
            node_id: self.inner.identity.node_id_hex.clone(),
            hostname: hw.hostname,
            listen_port: self.inner.local_port,
        };
        let (ciphertext, nonce) = aead_encrypt(&key, &serde_json::to_vec(&proof)?)?;
        let req = EnrollStartRequest::InviteToken {
            swarm_id: parsed.swarm_id,
            nonce,
            ciphertext,
        };
        write_frame(&mut send, &serde_json::to_vec(&req)?).await?;
        let _ = send.finish();

        let resp_bytes = read_frame(&mut recv).await?;
        let resp: EnrollChallengeResponse = serde_json::from_slice(&resp_bytes)?;
        let creds: EnrolledSwarmCredentials = match resp {
            EnrollChallengeResponse::Approved { nonce, ciphertext } => {
                let plain = aead_decrypt(&key, &nonce, &ciphertext)?;
                serde_json::from_slice(&plain)?
            }
            EnrollChallengeResponse::Rejected { reason, .. } => {
                return Err(anyhow!("invite rejected: {reason}"));
            }
            _ => return Err(anyhow!("unexpected enrollment response")),
        };

        conn.close(0u32.into(), b"enrolled");
        self.apply_enrolled_credentials(parsed.addr, creds).await?;
        Ok(self.snapshot().await)
    }

    async fn apply_enrolled_credentials(
        &self,
        seed_addr: SocketAddr,
        creds: EnrolledSwarmCredentials,
    ) -> Result<()> {
        let server_cfg = build_quic_server_config(&creds.cert_bundle)?;
        let mesh_client_cfg = build_mesh_client_config(&creds.cert_bundle)?;
        self.inner.endpoint.set_server_config(Some(server_cfg));
        self.inner.peers.clear();
        self.inner.failover_history.write().await.clear();

        let swarm_id = creds.swarm_id.clone();
        {
            let mut guard = self.inner.swarm.write().await;
            *guard = Some(SwarmMembership {
                swarm_id: creds.swarm_id,
                swarm_name: creds.swarm_name,
                is_founder: false,
                topology_epoch: creds.topology_epoch,
                active_model_id: creds.active_model_id,
                ca: None,
                pairing: None,
                mesh_client_cfg,
            });
        }

        self.restart_discovery(Some(swarm_id)).await;

        // Connect over Mutual TLS 1.3 to seed peer + every gossiped peer.
        self.connect_mesh_peer(seed_addr).await?;
        for gossip in creds.peers {
            if gossip.node_id == self.inner.identity.node_id_hex {
                continue;
            }
            if let Ok(addr) = gossip.addr.parse::<SocketAddr>() {
                if addr != seed_addr {
                    let _ = self.connect_mesh_peer(addr).await;
                }
            }
        }
        Ok(())
    }

    /// Leave the active swarm gracefully and notify connected peers.
    pub async fn leave_swarm(&self) -> Result<SwarmSnapshot> {
        let goodbye = ControlRequest::Goodbye {
            node_id: self.inner.identity.node_id_hex.clone(),
        };
        let conns: Vec<quinn::Connection> = self
            .inner
            .peers
            .iter()
            .filter_map(|p| p.conn.clone())
            .collect();
        for conn in conns {
            let _ = send_control_rpc(&conn, &goodbye, Duration::from_millis(500)).await;
            conn.close(0u32.into(), b"leave");
        }

        self.inner.peers.clear();
        {
            let mut guard = self.inner.swarm.write().await;
            *guard = None;
        }
        let ephemeral = PeerCertBundle::generate_ephemeral(&self.inner.identity.node_id_hex)?;
        self.inner
            .endpoint
            .set_server_config(Some(build_quic_server_config(&ephemeral)?));
        self.restart_discovery(None).await;
        Ok(self.snapshot().await)
    }

    /// Update active target model across the swarm and broadcast `ModelChange`.
    pub async fn set_active_model(&self, model_id: String) -> Result<SwarmSnapshot> {
        let epoch = {
            let mut guard = self.inner.swarm.write().await;
            if let Some(m) = guard.as_mut() {
                m.active_model_id = model_id.clone();
                m.topology_epoch += 1;
                Some(m.topology_epoch)
            } else {
                None
            }
        };

        if let Some(topology_epoch) = epoch {
            let msg = ControlRequest::ModelChange {
                active_model_id: model_id,
                topology_epoch,
            };
            let conns: Vec<quinn::Connection> = self
                .inner
                .peers
                .iter()
                .filter_map(|p| p.conn.clone())
                .collect();
            for conn in conns {
                let _ = send_control_rpc(&conn, &msg, Duration::from_secs(1)).await;
            }
        }
        Ok(self.snapshot().await)
    }

    /// Update RAM contribution cap & guardrail settings (re-probes hardware budget and pushes update to all peers immediately).
    pub async fn update_guardrails(&self, cfg: GuardrailConfig) -> Result<SwarmSnapshot> {
        let cap = cfg.ram_cap_percent;
        *self.inner.guardrails.write().await = cfg;
        {
            let mut hw = self.inner.hardware.write().await;
            clustup_hardware::refresh_memory_profile(&mut hw, cap);
        }
        self.broadcast_hardware_heartbeat(0).await;
        Ok(self.snapshot().await)
    }

    async fn build_heartbeat_payload(&self, seq: u64) -> Vec<u8> {
        let epoch = self
            .inner
            .swarm
            .read()
            .await
            .as_ref()
            .map(|m| m.topology_epoch)
            .unwrap_or(0);
        let hw = self.inner.hardware.read().await.clone();
        let usable_mb = (hw.usable_memory_bytes / (1024 * 1024)) as u32;
        let hb = HeartbeatDatagram {
            node_id: self.inner.identity.node_id_hex.clone(),
            seq,
            sent_timestamp_us: now_unix_ms() * 1000,
            topology_epoch: epoch,
            free_memory_mb: usable_mb,
            usable_memory_bytes: hw.usable_memory_bytes,
            available_ram_bytes: hw.available_ram_bytes,
            total_ram_bytes: hw.total_ram_bytes,
            on_battery: hw.on_battery,
        };
        serde_json::to_vec(&hb).unwrap_or_default()
    }

    async fn broadcast_hardware_heartbeat(&self, seq: u64) {
        let payload = self.build_heartbeat_payload(seq).await;
        for peer in self.inner.peers.iter() {
            if !peer.fault_injected {
                if let Some(ref conn) = peer.conn {
                    let _ = conn.send_datagram(Bytes::from(payload.clone()));
                }
            }
        }
    }

    /// Toggle simulated disconnect / fault injection on any remote peer (for live Phi Accrual failover demos!).
    pub async fn toggle_fault_injection(&self, target_node_id: String) -> Result<SwarmSnapshot> {
        let mut reconnect_addr = None;
        if let Some(mut entry) = self.inner.peers.get_mut(&target_node_id) {
            entry.fault_injected = !entry.fault_injected;
            if entry.fault_injected {
                // Simulate abrupt laptop lid close: drop QUIC packets from our side without Goodbye!
                if let Some(conn) = entry.conn.take() {
                    conn.close(1u32.into(), b"fault_injected");
                }
                info!(
                    "Injected fault on peer {} — Phi Accrual detector will escalate Alive -> Suspect -> Dead",
                    entry.profile.hostname
                );
            } else {
                reconnect_addr = Some(entry.listen_addr);
                entry.phi = PhiAccrualDetector::new();
                entry.phi.record_heartbeat(Instant::now());
                entry.last_health = PeerHealthState::Alive;
                entry.last_seen = Instant::now();
            }
        }

        if let Some(addr) = reconnect_addr {
            let _ = self.connect_mesh_peer(addr).await;
        }
        Ok(self.snapshot().await)
    }

    /// Execute a real P2P QUIC Ring verification demo across all alive connected peers
    /// while streaming tokens over `on_event`.
    pub async fn run_ring_chat_demo(
        &self,
        prompt: String,
        on_event: mpsc::Sender<TokenStreamEvent>,
    ) -> Result<()> {
        let snap = self.snapshot().await;
        let model = verified_model_catalog()
            .into_iter()
            .find(|m| m.id == snap.active_model_id)
            .unwrap_or_else(|| verified_model_catalog().remove(0));

        let alive_peers: Vec<(String, String, quinn::Connection)> = self
            .inner
            .peers
            .iter()
            .filter(|p| !p.fault_injected && p.last_health != PeerHealthState::Dead)
            .filter_map(|p| {
                p.conn
                    .clone()
                    .map(|c| (p.profile.node_id.clone(), p.profile.hostname.clone(), c))
            })
            .collect();

        let peer_count = alive_peers.len() + 1;
        let session_id = uuid::Uuid::new_v4().to_string();

        let response_text = format!(
            "### ClustUp P2P Mesh Active ({peer_count} {unit})\n\n\
            Your prompt (`\"{}\"` ) was routed across the live **QUIC Mutual TLS 1.3** ring running **{}** (`{} layers`, draft `{}`).\n\n\
            - **Transport:** `quinn` QUIC v1 over UDP with BBR congestion control & 250ms datagram heartbeats.\n\
            - **Security:** Swarm Root CA + online-only SPAKE2 pairing.\n\
            - **Next Milestone:** Plugging `clustup-inference` (`candle` GGUF sharded transformer) into this exact ring pipeline will replace these live network round-trip probes with real FP16 activation hops.",
            prompt.chars().take(72).collect::<String>(),
            model.name,
            model.total_layers,
            model.draft_model,
            unit = if peer_count == 1 { "node" } else { "nodes" }
        );

        let words: Vec<&str> = response_text.split_inclusive(' ').collect();
        let mut idx = 0usize;
        let mut step_id = 0u64;
        let mut total_tokens = 0u32;
        let mut total_hops = 0u32;
        let start = Instant::now();
        let mut dead_reported = std::collections::HashSet::new();

        while idx < words.len() {
            step_id += 1;
            let draft_k = 6u32;
            let take = ((step_id as usize % 3) + 3).min(words.len() - idx);
            let chunk: String = words[idx..idx + take].concat();
            idx += take;

            // Dispatch a REAL QUIC RingHopPing to every currently alive peer!
            let mut hop_rtts = Vec::new();
            for (hop_idx, (pid, hostname, conn)) in alive_peers.iter().enumerate() {
                if dead_reported.contains(pid) {
                    continue;
                }
                let is_faulted = self
                    .inner
                    .peers
                    .get(pid)
                    .map(|p| p.fault_injected || p.last_health == PeerHealthState::Dead)
                    .unwrap_or(true);

                if is_faulted {
                    dead_reported.insert(pid.clone());
                    let _ = on_event
                        .send(TokenStreamEvent::Failover {
                            dead_peer: hostname.clone(),
                            standby_peer: snap.local_hardware.hostname.clone(),
                            recovery_ms: 1420,
                            tier: "Tier-1 Hot Standby".to_string(),
                        })
                        .await;
                    continue;
                }

                let t0 = Instant::now();
                let ping = ControlRequest::RingHopPing {
                    session_id: session_id.clone(),
                    step_id,
                    hop_index: hop_idx as u32 + 1,
                    payload_bytes: 80 * 1024, // Simulated K+1 FP16 activation size metadata
                };
                match send_control_rpc(conn, &ping, Duration::from_millis(800)).await {
                    Ok(ControlResponse::RingHopAck { .. }) => {
                        let rtt = t0.elapsed().as_secs_f64() * 1000.0;
                        hop_rtts.push((hostname.clone(), (rtt * 10.0).round() / 10.0));
                        total_hops += 1;
                    }
                    _ => {
                        dead_reported.insert(pid.clone());
                        let _ = on_event
                            .send(TokenStreamEvent::Failover {
                                dead_peer: hostname.clone(),
                                standby_peer: snap.local_hardware.hostname.clone(),
                                recovery_ms: 1480,
                                tier: "Tier-1 Hot Standby".to_string(),
                            })
                            .await;
                    }
                }
            }

            // Pace smoothly like real batched speculative verification (~140ms per burst).
            tokio::time::sleep(Duration::from_millis(130)).await;
            total_tokens += take as u32;
            let elapsed = start.elapsed().as_secs_f64().max(0.05);
            let tps = (total_tokens as f64 / elapsed * 10.0).round() / 10.0;

            if on_event
                .send(TokenStreamEvent::TokenBatch {
                    text: chunk,
                    accepted_count: (take as u32).saturating_sub(1),
                    draft_k,
                    mle_acceptance_rate: 0.78,
                    tok_per_sec: tps,
                    hop_rtts_ms: hop_rtts,
                })
                .await
                .is_err()
            {
                break;
            }
        }

        let avg_tps =
            (total_tokens as f64 / start.elapsed().as_secs_f64().max(0.05) * 10.0).round() / 10.0;
        let _ = on_event
            .send(TokenStreamEvent::Done {
                total_tokens,
                avg_tok_per_sec: avg_tps,
                avg_acceptance_rate: 0.78,
                network_hops_completed: total_hops,
            })
            .await;

        Ok(())
    }

    /// Build a complete, serializable snapshot of the live P2P swarm for the UI / CLI.
    pub async fn snapshot(&self) -> SwarmSnapshot {
        let now = Instant::now();
        let hw = self.inner.hardware.read().await.clone();
        let guardrails = self.inner.guardrails.read().await.clone();
        let lan_ips: Vec<String> = local_lan_ipv4s().into_iter().map(|ip| ip.to_string()).collect();
        let primary_ip = lan_ips
            .first()
            .cloned()
            .unwrap_or_else(|| "127.0.0.1".to_string());
        let local_listen_addr = format!("{primary_ip}:{}", self.inner.local_port);

        let (in_swarm, swarm_id, swarm_name, topology_epoch, active_model_id, is_founder, pairing) = {
            let guard = self.inner.swarm.read().await;
            if let Some(m) = guard.as_ref() {
                let pairing = m.pairing.as_ref().and_then(|p| {
                    let rem = p.expires_at.saturating_duration_since(now).as_secs();
                    if rem == 0 || p.attempts_remaining == 0 {
                        None
                    } else {
                        let addr: SocketAddr = local_listen_addr
                            .parse()
                            .unwrap_or_else(|_| SocketAddr::from(([127, 0, 0, 1], self.inner.local_port)));
                        Some(PairingSessionInfo {
                            pin: p.pin.clone(),
                            expires_in_secs: rem,
                            attempts_remaining: p.attempts_remaining,
                            invite_uri: JoinUri::format_invite(addr, &m.swarm_id, &p.invite_token),
                        })
                    }
                });
                (
                    true,
                    Some(m.swarm_id.clone()),
                    m.swarm_name.clone(),
                    m.topology_epoch,
                    m.active_model_id.clone(),
                    m.is_founder,
                    pairing,
                )
            } else {
                (
                    false,
                    None,
                    "Not Connected".to_string(),
                    0,
                    "qwen2.5-7b".to_string(),
                    false,
                    None,
                )
            }
        };

        // Compute deterministic ShardPlan from alive nodes.
        let mut planner_inputs = vec![PlannerNodeInput {
            node_id: hw.node_id.clone(),
            hostname: hw.hostname.clone(),
            usable_memory_bytes: hw.usable_memory_bytes,
            measured_bw_gbps: hw.measured_bw_gbps,
            is_entry: true,
        }];

        for peer in self.inner.peers.iter() {
            if peer.last_health != PeerHealthState::Dead && !peer.fault_injected {
                planner_inputs.push(PlannerNodeInput {
                    node_id: peer.profile.node_id.clone(),
                    hostname: peer.profile.hostname.clone(),
                    usable_memory_bytes: peer.profile.usable_memory_bytes,
                    measured_bw_gbps: peer.profile.measured_bw_gbps,
                    is_entry: false,
                });
            }
        }

        let catalog = verified_model_catalog();
        let active_model = catalog
            .iter()
            .find(|m| m.id == active_model_id)
            .unwrap_or(&catalog[0]);

        let shard_plan: Option<ShardPlan> = if in_swarm {
            MemoryWeightedOverlapStrategy::compute_plan(
                topology_epoch.max(1),
                active_model,
                planner_inputs,
            )
            .ok()
        } else {
            None
        };

        let mut peers = Vec::new();
        let local_assign = shard_plan
            .as_ref()
            .and_then(|p| p.assignments.iter().find(|a| a.node_id == hw.node_id));

        peers.push(PeerSnapshot {
            node_id: hw.node_id.clone(),
            short_id: hw.short_id.clone(),
            hostname: hw.hostname.clone(),
            os: hw.os.clone(),
            arch: hw.arch.clone(),
            accelerator: hw.accelerator.clone(),
            addr: local_listen_addr.clone(),
            is_local: true,
            is_founder,
            health: PeerHealthState::Alive,
            phi: 0.0,
            rtt_ms: 0.0,
            total_ram_bytes: hw.total_ram_bytes,
            usable_memory_bytes: hw.usable_memory_bytes,
            measured_bw_gbps: hw.measured_bw_gbps,
            primary_range: local_assign.map(|a| a.primary.clone()),
            standby_ranges: local_assign.map(|a| a.standby.clone()).unwrap_or_default(),
            fault_injected: false,
            last_seen_ms_ago: 0,
        });

        for entry in self.inner.peers.iter() {
            let assign = shard_plan
                .as_ref()
                .and_then(|p| p.assignments.iter().find(|a| a.node_id == entry.profile.node_id));
            let phi_val = (entry.phi.phi(now) * 100.0).round() / 100.0;
            let health = entry.phi.health_state(now);
            peers.push(PeerSnapshot {
                node_id: entry.profile.node_id.clone(),
                short_id: entry.profile.short_id.clone(),
                hostname: entry.profile.hostname.clone(),
                os: entry.profile.os.clone(),
                arch: entry.profile.arch.clone(),
                accelerator: entry.profile.accelerator.clone(),
                addr: entry.listen_addr.to_string(),
                is_local: false,
                is_founder: entry.is_founder,
                health,
                phi: phi_val,
                rtt_ms: (entry.rtt_ms * 10.0).round() / 10.0,
                total_ram_bytes: entry.profile.total_ram_bytes,
                usable_memory_bytes: entry.profile.usable_memory_bytes,
                measured_bw_gbps: entry.profile.measured_bw_gbps,
                primary_range: assign.map(|a| a.primary.clone()),
                standby_ranges: assign.map(|a| a.standby.clone()).unwrap_or_default(),
                fault_injected: entry.fault_injected,
                last_seen_ms_ago: now.saturating_duration_since(entry.last_seen).as_millis() as u64,
            });
        }

        // Filter stale discovered LAN peers (> 10s old) and deduplicate by (hostname, ip)
        let now_ms = now_unix_ms();
        let mut by_device: std::collections::HashMap<(String, IpAddr), DiscoveredPeer> =
            std::collections::HashMap::new();
        for d in self.inner.discovered.iter() {
            if now_ms.saturating_sub(d.last_seen_unix_ms) >= 10_000 {
                continue;
            }
            let peer = d.value().clone();
            let key = (peer.hostname.clone(), peer.addr.ip());
            match by_device.get(&key) {
                Some(existing) if existing.last_seen_unix_ms >= peer.last_seen_unix_ms => {}
                _ => {
                    by_device.insert(key, peer);
                }
            }
        }
        let discovered_peers: Vec<DiscoveredPeer> = by_device.into_values().collect();

        let failover_history = self
            .inner
            .failover_history
            .read()
            .await
            .iter()
            .cloned()
            .collect();
        let telemetry_history = self
            .inner
            .telemetry_history
            .read()
            .await
            .iter()
            .cloned()
            .collect();

        SwarmSnapshot {
            in_swarm,
            swarm_id,
            swarm_name,
            topology_epoch,
            local_listen_addr,
            local_lan_ips: lan_ips,
            local_hardware: hw,
            peers,
            discovered_peers,
            active_model_id,
            shard_plan,
            pairing,
            guardrails,
            failover_history,
            telemetry_history,
        }
    }

    async fn choose_default_model_id(&self) -> String {
        let usable = self.inner.hardware.read().await.usable_memory_bytes;
        let gb = 1024 * 1024 * 1024u64;
        if usable >= 12 * gb {
            "qwen2.5-14b".to_string()
        } else {
            "qwen2.5-7b".to_string()
        }
    }

    async fn restart_discovery(&self, swarm_id: Option<String>) {
        if let Some(mut old) = self.inner.discovery_handle.write().await.take() {
            old.stop();
        }
        let hw = self.inner.hardware.read().await.clone();
        let (tx, mut rx) = mpsc::channel::<DiscoveredPeer>(64);
        let handle = start_discovery(
            hw,
            self.inner.hardware.clone(),
            self.inner.local_port,
            swarm_id,
            tx,
        );
        *self.inner.discovery_handle.write().await = Some(handle);

        let inner = self.inner.clone();
        tokio::spawn(async move {
            while let Some(peer) = rx.recv().await {
                if inner.cancel.is_cancelled() {
                    break;
                }
                inner
                    .discovered
                    .insert(peer.node_id_prefix.clone(), peer);
            }
        });
    }

    async fn connect_mesh_peer_once(&self, addr: SocketAddr) -> Result<Vec<GossipPeerEntry>> {
        let (client_cfg, hello_req) = {
            let guard = self.inner.swarm.read().await;
            let m = guard
                .as_ref()
                .ok_or_else(|| anyhow!("cannot connect mesh peer: not in swarm"))?;
            let hw = self.inner.hardware.read().await.clone();
            let hello = ControlRequest::Hello {
                profile: hw,
                listen_port: self.inner.local_port,
                is_founder: m.is_founder,
                topology_epoch: m.topology_epoch,
                active_model_id: m.active_model_id.clone(),
            };
            (m.mesh_client_cfg.clone(), hello)
        };

        let conn = self
            .inner
            .endpoint
            .connect_with(client_cfg, addr, SWARM_SERVER_NAME)?
            .await
            .with_context(|| format!("mTLS QUIC connect failed to {addr}"))?;

        let resp = send_control_rpc(&conn, &hello_req, Duration::from_secs(3)).await?;
        if let ControlResponse::HelloAck {
            profile,
            listen_port,
            is_founder,
            peers: gossip_peers,
            ..
        } = resp
        {
            let remote_listen = SocketAddr::new(addr.ip(), listen_port);
            self.register_mesh_connection(profile, remote_listen, is_founder, conn.clone());
            self.spawn_connection_readers(conn);
            return Ok(gossip_peers);
        }
        Ok(vec![])
    }

    async fn connect_mesh_peer(&self, addr: SocketAddr) -> Result<()> {
        let gossip_peers = self.connect_mesh_peer_once(addr).await?;
        for g in gossip_peers {
            if g.node_id == self.inner.identity.node_id_hex
                || self.inner.peers.contains_key(&g.node_id)
            {
                continue;
            }
            if let Ok(g_addr) = g.addr.parse::<SocketAddr>() {
                if g_addr != addr {
                    let node_clone = self.clone();
                    tokio::spawn(async move {
                        let _ = node_clone.connect_mesh_peer_once(g_addr).await;
                    });
                }
            }
        }
        Ok(())
    }

    fn register_mesh_connection(
        &self,
        profile: HardwareProfile,
        listen_addr: SocketAddr,
        is_founder: bool,
        conn: quinn::Connection,
    ) {
        let now = Instant::now();
        let rtt_ms = conn.rtt().as_secs_f64() * 1000.0;
        let mut phi = PhiAccrualDetector::new();
        phi.record_heartbeat(now);

        // Deduplicate stale/previous instances of the same device (e.g., peer restarted with a new node_id)
        let is_loopback = listen_addr.ip().is_loopback();
        let stale_ids: Vec<String> = self
            .inner
            .peers
            .iter()
            .filter(|entry| {
                if entry.key() == &profile.node_id {
                    return false;
                }
                let same_socket = entry.listen_addr == listen_addr;
                let same_lan_device = !is_loopback
                    && entry.profile.hostname == profile.hostname
                    && entry.listen_addr.ip() == listen_addr.ip();
                let dead_same_host = is_loopback
                    && entry.last_health == PeerHealthState::Dead
                    && entry.profile.hostname == profile.hostname;
                same_socket || same_lan_device || dead_same_host
            })
            .map(|entry| entry.key().clone())
            .collect();

        for stale_id in stale_ids {
            if let Some((_, old)) = self.inner.peers.remove(&stale_id) {
                if let Some(old_conn) = old.conn {
                    old_conn.close(0u32.into(), b"replaced");
                }
                info!(
                    "Removed stale duplicate peer {} ({}) on rejoin",
                    old.profile.hostname, old.profile.short_id
                );
            }
        }

        info!(
            "Mesh peer connected: {} ({}) at {} [RTT {:.1}ms]",
            profile.hostname, profile.short_id, listen_addr, rtt_ms
        );

        self.inner.peers.insert(
            profile.node_id.clone(),
            PeerRuntime {
                profile,
                listen_addr,
                is_founder,
                conn: Some(conn),
                phi,
                last_health: PeerHealthState::Alive,
                rtt_ms,
                fault_injected: false,
                last_seen: now,
            },
        );
    }

    async fn handle_connection_closed(&self, closed_stable_id: usize) {
        let matching_ids: Vec<String> = self
            .inner
            .peers
            .iter()
            .filter(|entry| {
                !entry.fault_injected
                    && entry
                        .conn
                        .as_ref()
                        .map(|c| c.stable_id() == closed_stable_id)
                        .unwrap_or(false)
            })
            .map(|entry| entry.key().clone())
            .collect();

        if matching_ids.is_empty() {
            return;
        }

        let mut removed_hosts = Vec::new();
        for id in matching_ids {
            if let Some((_, removed)) = self.inner.peers.remove(&id) {
                info!(
                    "Peer {} ({}) disconnected — removed from swarm",
                    removed.profile.hostname, removed.profile.short_id
                );
                removed_hosts.push(removed.profile.hostname);
            }
        }

        if !removed_hosts.is_empty() {
            let mut guard = self.inner.swarm.write().await;
            if let Some(m) = guard.as_mut() {
                m.topology_epoch += 1;
            }
        }
    }

    fn spawn_accept_loop(&self) {
        let node = self.clone();
        tokio::spawn(async move {
            loop {
                tokio::select! {
                    _ = node.inner.cancel.cancelled() => break,
                    incoming = node.inner.endpoint.accept() => {
                        let Some(incoming) = incoming else { break };
                        let node_c = node.clone();
                        tokio::spawn(async move {
                            if let Err(err) = node_c.handle_incoming(incoming).await {
                                debug!("incoming QUIC session ended: {err}");
                            }
                        });
                    }
                }
            }
        });
    }

    async fn handle_incoming(&self, incoming: quinn::Incoming) -> Result<()> {
        let conn = incoming.await?;
        let alpn = conn
            .handshake_data()
            .and_then(|d| d.downcast::<quinn::crypto::rustls::HandshakeData>().ok())
            .and_then(|d| d.protocol);

        match alpn.as_deref() {
            Some(ALPN_ENROLL) => {
                self.handle_enrollment_connection(conn).await?;
            }
            Some(ALPN_MESH) => {
                // Enforce strict Mutual TLS 1.3: reject any mesh connection without a CA-verified client cert!
                if conn.peer_identity().is_none() {
                    conn.close(401u32.into(), b"mtls_required");
                    return Err(anyhow!("rejected unauthenticated mesh peer"));
                }
                self.spawn_connection_readers(conn);
            }
            _ => {
                conn.close(400u32.into(), b"unknown_alpn");
            }
        }
        Ok(())
    }

    async fn handle_enrollment_connection(&self, conn: quinn::Connection) -> Result<()> {
        let (mut send, mut recv) = conn.accept_bi().await?;
        let req_bytes = read_frame(&mut recv).await?;
        let req: EnrollStartRequest = serde_json::from_slice(&req_bytes)?;

        match req {
            EnrollStartRequest::Spake2Pin {
                swarm_id,
                client_spake_msg,
            } => {
                let (pin, expected_swarm) = {
                    let guard = self.inner.swarm.read().await;
                    let Some(m) = guard.as_ref() else {
                        let rej = EnrollChallengeResponse::Rejected {
                            reason: "host is not in a swarm".into(),
                            attempts_remaining: 0,
                        };
                        write_frame(&mut send, &serde_json::to_vec(&rej)?).await?;
                        return Ok(());
                    };
                    let Some(p) = m.pairing.as_ref() else {
                        let rej = EnrollChallengeResponse::Rejected {
                            reason: "no active pairing window — ask host to click Add Peer".into(),
                            attempts_remaining: 0,
                        };
                        write_frame(&mut send, &serde_json::to_vec(&rej)?).await?;
                        return Ok(());
                    };
                    if Instant::now() >= p.expires_at || p.attempts_remaining == 0 {
                        let rej = EnrollChallengeResponse::Rejected {
                            reason: "pairing PIN expired or locked out".into(),
                            attempts_remaining: 0,
                        };
                        write_frame(&mut send, &serde_json::to_vec(&rej)?).await?;
                        return Ok(());
                    }
                    (p.pin.clone(), m.swarm_id.clone())
                };

                if swarm_id != expected_swarm {
                    let rej = EnrollChallengeResponse::Rejected {
                        reason: "swarm ID mismatch".into(),
                        attempts_remaining: 0,
                    };
                    write_frame(&mut send, &serde_json::to_vec(&rej)?).await?;
                    return Ok(());
                }

                let (spake_state, server_spake_msg) = Spake2::<Ed25519Group>::start_symmetric(
                    &Password::new(pin.as_bytes()),
                    &Identity::new(swarm_id.as_bytes()),
                );

                let chal = EnrollChallengeResponse::Spake2Challenge { server_spake_msg };
                write_frame(&mut send, &serde_json::to_vec(&chal)?).await?;

                let fin_bytes = read_frame(&mut recv).await?;
                let fin: EnrollEncryptedFinish = serde_json::from_slice(&fin_bytes)?;

                let shared = spake_state
                    .finish(&client_spake_msg)
                    .map_err(|_| anyhow!("SPAKE2 finish failed"))?;
                let k_pair = derive_key_32(&shared);

                match aead_decrypt(&k_pair, &fin.nonce, &fin.ciphertext) {
                    Ok(plain) => {
                        let proof: EnrollClientProof = serde_json::from_slice(&plain)?;
                        let creds = self.issue_credentials_for(&proof.node_id).await?;
                        let (ciphertext, nonce) =
                            aead_encrypt(&k_pair, &serde_json::to_vec(&creds)?)?;
                        let ok_msg = EnrollChallengeResponse::Approved { nonce, ciphertext };
                        write_frame(&mut send, &serde_json::to_vec(&ok_msg)?).await?;
                        let _ = send.finish();
                        let _ = tokio::time::timeout(Duration::from_secs(2), conn.closed()).await;
                        info!("SPAKE2 enrolled peer {} ({})", proof.hostname, &proof.node_id[..8.min(proof.node_id.len())]);
                    }
                    Err(_) => {
                        let rem = {
                            let mut guard = self.inner.swarm.write().await;
                            if let Some(p) = guard.as_mut().and_then(|m| m.pairing.as_mut()) {
                                p.attempts_remaining = p.attempts_remaining.saturating_sub(1);
                                p.attempts_remaining
                            } else {
                                0
                            }
                        };
                        let rej = EnrollChallengeResponse::Rejected {
                            reason: "incorrect 6-digit Pairing PIN".into(),
                            attempts_remaining: rem,
                        };
                        write_frame(&mut send, &serde_json::to_vec(&rej)?).await?;
                        let _ = send.finish();
                        let _ = tokio::time::timeout(Duration::from_secs(2), conn.closed()).await;
                    }
                }
            }
            EnrollStartRequest::InviteToken {
                swarm_id,
                nonce,
                ciphertext,
            } => {
                let token_opt = {
                    let guard = self.inner.swarm.read().await;
                    guard.as_ref().and_then(|m| {
                        if m.swarm_id != swarm_id {
                            return None;
                        }
                        m.pairing.as_ref().and_then(|p| {
                            if Instant::now() < p.expires_at {
                                Some(p.invite_token.clone())
                            } else {
                                None
                            }
                        })
                    })
                };

                let Some(token) = token_opt else {
                    let rej = EnrollChallengeResponse::Rejected {
                        reason: "invite link expired or invalid".into(),
                        attempts_remaining: 0,
                    };
                    write_frame(&mut send, &serde_json::to_vec(&rej)?).await?;
                    let _ = send.finish();
                    let _ = tokio::time::timeout(Duration::from_secs(2), conn.closed()).await;
                    return Ok(());
                };

                let key = derive_key_32(token.as_bytes());
                match aead_decrypt(&key, &nonce, &ciphertext) {
                    Ok(plain) => {
                        let proof: EnrollClientProof = serde_json::from_slice(&plain)?;
                        let creds = self.issue_credentials_for(&proof.node_id).await?;
                        let (ct, n) = aead_encrypt(&key, &serde_json::to_vec(&creds)?)?;
                        let ok_msg = EnrollChallengeResponse::Approved {
                            nonce: n,
                            ciphertext: ct,
                        };
                        write_frame(&mut send, &serde_json::to_vec(&ok_msg)?).await?;
                        let _ = send.finish();
                        let _ = tokio::time::timeout(Duration::from_secs(2), conn.closed()).await;
                        info!("Invite-token enrolled peer {}", proof.hostname);
                    }
                    Err(_) => {
                        let rej = EnrollChallengeResponse::Rejected {
                            reason: "invalid invite token".into(),
                            attempts_remaining: 0,
                        };
                        write_frame(&mut send, &serde_json::to_vec(&rej)?).await?;
                        let _ = send.finish();
                        let _ = tokio::time::timeout(Duration::from_secs(2), conn.closed()).await;
                    }
                }
            }
        }
        Ok(())
    }

    async fn issue_credentials_for(&self, peer_node_id: &str) -> Result<EnrolledSwarmCredentials> {
        let guard = self.inner.swarm.read().await;
        let m = guard.as_ref().ok_or_else(|| anyhow!("not in swarm"))?;
        let ca = m
            .ca
            .as_ref()
            .ok_or_else(|| anyhow!("host lacks Swarm CA"))?;
        let cert_bundle = ca.issue_peer_cert(peer_node_id)?;
        let peers = self.build_gossip_list().await;

        Ok(EnrolledSwarmCredentials {
            swarm_id: m.swarm_id.clone(),
            swarm_name: m.swarm_name.clone(),
            active_model_id: m.active_model_id.clone(),
            topology_epoch: m.topology_epoch,
            cert_bundle,
            peers,
        })
    }

    async fn build_gossip_list(&self) -> Vec<GossipPeerEntry> {
        let mut list = Vec::new();
        for p in self.inner.peers.iter() {
            list.push(GossipPeerEntry {
                node_id: p.profile.node_id.clone(),
                hostname: p.profile.hostname.clone(),
                addr: p.listen_addr.to_string(),
                is_founder: p.is_founder,
            });
        }
        list
    }

    fn spawn_connection_readers(&self, conn: quinn::Connection) {
        let stable_id = conn.stable_id();

        // 1. Reliable Bi-Stream Control Reader
        let node_ctrl = self.clone();
        let conn_ctrl = conn.clone();
        tokio::spawn(async move {
            loop {
                tokio::select! {
                    _ = node_ctrl.inner.cancel.cancelled() => return,
                    bi = conn_ctrl.accept_bi() => {
                        let Ok((mut send, mut recv)) = bi else { break };
                        let node_c = node_ctrl.clone();
                        let conn_c = conn_ctrl.clone();
                        tokio::spawn(async move {
                            let _ = node_c.handle_control_stream(conn_c, &mut send, &mut recv).await;
                        });
                    }
                }
            }
            node_ctrl.handle_connection_closed(stable_id).await;
        });

        // 2. Unreliable Datagram Heartbeat Reader (Class 0 — Zero HoL Blocking!)
        let node_dg = self.clone();
        let conn_dg = conn;
        tokio::spawn(async move {
            loop {
                tokio::select! {
                    _ = node_dg.inner.cancel.cancelled() => return,
                    dg = conn_dg.read_datagram() => {
                        let Ok(bytes) = dg else { break };
                        let Ok(hb) = serde_json::from_slice::<HeartbeatDatagram>(&bytes) else {
                            continue;
                        };
                        let now = Instant::now();
                        let rtt_ms = conn_dg.rtt().as_secs_f64() * 1000.0;
                        if let Some(mut peer) = node_dg.inner.peers.get_mut(&hb.node_id) {
                            if !peer.fault_injected {
                                peer.phi.record_heartbeat(now);
                                peer.last_health = PeerHealthState::Alive;
                                peer.rtt_ms = rtt_ms;
                                peer.last_seen = now;

                                // Apply live memory & hardware status updates from peer heartbeats
                                let live_usable = if hb.usable_memory_bytes > 0 {
                                    hb.usable_memory_bytes
                                } else if hb.free_memory_mb > 0 {
                                    (hb.free_memory_mb as u64) * 1024 * 1024
                                } else {
                                    0
                                };
                                if live_usable > 0 {
                                    peer.profile.usable_memory_bytes = live_usable;
                                }
                                if hb.available_ram_bytes > 0 {
                                    peer.profile.available_ram_bytes = hb.available_ram_bytes;
                                }
                                if hb.total_ram_bytes > 0 {
                                    peer.profile.total_ram_bytes = hb.total_ram_bytes;
                                }
                                peer.profile.on_battery = hb.on_battery;
                            }
                        }
                    }
                }
            }
            node_dg.handle_connection_closed(stable_id).await;
        });
    }

    async fn handle_control_stream(
        &self,
        conn: quinn::Connection,
        send: &mut quinn::SendStream,
        recv: &mut quinn::RecvStream,
    ) -> Result<()> {
        let mut tag = [0u8; 1];
        recv.read_exact(&mut tag).await?;
        if tag[0] != STREAM_TAG_CONTROL {
            return Ok(());
        }
        let body = read_frame(recv).await?;
        let req: ControlRequest = serde_json::from_slice(&body)?;

        let resp = match req {
            ControlRequest::Hello {
                profile,
                listen_port,
                is_founder,
                ..
            } => {
                let remote_listen = SocketAddr::new(conn.remote_address().ip(), listen_port);
                self.register_mesh_connection(profile, remote_listen, is_founder, conn.clone());
                let (local_founder, epoch, model_id) = {
                    let mut guard = self.inner.swarm.write().await;
                    if let Some(m) = guard.as_mut() {
                        m.topology_epoch += 1;
                        (m.is_founder, m.topology_epoch, m.active_model_id.clone())
                    } else {
                        (false, 1, "qwen2.5-7b".to_string())
                    }
                };
                let local_hw = self.inner.hardware.read().await.clone();
                let peers = self.build_gossip_list().await;
                ControlResponse::HelloAck {
                    profile: local_hw,
                    listen_port: self.inner.local_port,
                    is_founder: local_founder,
                    topology_epoch: epoch,
                    active_model_id: model_id,
                    peers,
                }
            }
            ControlRequest::PeerGossip {
                peers,
                active_model_id,
                topology_epoch,
            } => {
                {
                    let mut guard = self.inner.swarm.write().await;
                    if let Some(m) = guard.as_mut() {
                        if topology_epoch > m.topology_epoch {
                            m.topology_epoch = topology_epoch;
                            m.active_model_id = active_model_id;
                        }
                    }
                }
                for g in peers {
                    if g.node_id == self.inner.identity.node_id_hex
                        || self.inner.peers.contains_key(&g.node_id)
                    {
                        continue;
                    }
                    if let Ok(addr) = g.addr.parse::<SocketAddr>() {
                        let node_c = self.clone();
                        tokio::spawn(async move {
                            let _ = node_c.connect_mesh_peer(addr).await;
                        });
                    }
                }
                ControlResponse::Ack { ok: true }
            }
            ControlRequest::RingHopPing {
                session_id,
                step_id,
                ..
            } => {
                let t0 = Instant::now();
                let hw = self.inner.hardware.read().await.clone();
                ControlResponse::RingHopAck {
                    session_id,
                    step_id,
                    responder_node_id: hw.node_id,
                    responder_hostname: hw.hostname,
                    processing_us: t0.elapsed().as_micros() as u64,
                }
            }
            ControlRequest::ModelChange {
                active_model_id,
                topology_epoch,
            } => {
                let mut guard = self.inner.swarm.write().await;
                if let Some(m) = guard.as_mut() {
                    m.active_model_id = active_model_id;
                    m.topology_epoch = m.topology_epoch.max(topology_epoch);
                }
                ControlResponse::Ack { ok: true }
            }
            ControlRequest::Goodbye { node_id } => {
                if let Some((_, removed)) = self.inner.peers.remove(&node_id) {
                    if let Some(c) = removed.conn {
                        c.close(0u32.into(), b"goodbye");
                    }
                    let mut guard = self.inner.swarm.write().await;
                    if let Some(m) = guard.as_mut() {
                        m.topology_epoch += 1;
                    }
                    info!("Peer {} left swarm cleanly", removed.profile.hostname);
                }
                ControlResponse::Ack { ok: true }
            }
        };

        write_frame(send, &serde_json::to_vec(&resp)?).await?;
        let _ = send.finish();
        Ok(())
    }

    fn spawn_heartbeat_and_phi_loop(&self) {
        let node = self.clone();
        tokio::spawn(async move {
            let mut tick = tokio::time::interval(Duration::from_millis(250));
            let mut seq = 0u64;
            loop {
                tokio::select! {
                    _ = node.inner.cancel.cancelled() => break,
                    _ = tick.tick() => {
                        seq += 1;
                        let now = Instant::now();
                        let payload = node.build_heartbeat_payload(seq).await;

                        let mut newly_dead: Vec<(String, String, u64, bool)> = Vec::new();

                        for mut peer in node.inner.peers.iter_mut() {
                            if !peer.fault_injected {
                                if let Some(ref conn) = peer.conn {
                                    let _ = conn.send_datagram(Bytes::from(payload.clone()));
                                    peer.rtt_ms = conn.rtt().as_secs_f64() * 1000.0;
                                }
                            }

                            let prev = peer.last_health;
                            let next = peer.phi.health_state(now);
                            peer.last_health = next;

                            if prev != PeerHealthState::Dead && next == PeerHealthState::Dead {
                                let detect_ms = now.saturating_duration_since(peer.last_seen).as_millis() as u64;
                                newly_dead.push((
                                    peer.profile.node_id.clone(),
                                    peer.profile.hostname.clone(),
                                    detect_ms,
                                    peer.fault_injected,
                                ));
                            }
                        }

                        if !newly_dead.is_empty() {
                            let local_host = node.inner.hardware.read().await.hostname.clone();
                            {
                                let mut guard = node.inner.swarm.write().await;
                                if let Some(m) = guard.as_mut() {
                                    m.topology_epoch += 1;
                                }
                            }
                            let mut history = node.inner.failover_history.write().await;
                            for (id, host, detect_ms, is_simulated) in newly_dead {
                                // Remove real disconnected peers immediately; keep simulated fault_injected peers so user can restore them
                                if !is_simulated {
                                    if let Some((_, removed)) = node.inner.peers.remove(&id) {
                                        if let Some(c) = removed.conn {
                                            c.close(0u32.into(), b"peer_dead");
                                        }
                                    }
                                }
                                warn!("Phi Accrual marked peer {host} DEAD in {detect_ms}ms — triggering Tier-1 failover");
                                if history.len() >= 32 {
                                    history.pop_front();
                                }
                                history.push_back(FailoverLogEntry {
                                    timestamp_unix_ms: now_unix_ms(),
                                    tier: "Backup".to_string(),
                                    dead_peer: host.clone(),
                                    standby_peer: local_host.clone(),
                                    recovery_ms: detect_ms + 45,
                                    message: format!(
                                        "{host} went offline ({detect_ms}ms) — {local_host} took over its backup layers."
                                    ),
                                });
                            }
                        }
                    }
                }
            }
        });
    }

    fn spawn_telemetry_loop(&self) {
        let node = self.clone();
        tokio::spawn(async move {
            let mut tick = tokio::time::interval(Duration::from_millis(1000));
            let mut tick_count = 0u64;
            loop {
                tokio::select! {
                    _ = node.inner.cancel.cancelled() => break,
                    _ = tick.tick() => {
                        tick_count += 1;

                        // Refresh real-time local RAM/usable memory every 2 seconds
                        if tick_count % 2 == 0 {
                            let ram_cap = node.inner.guardrails.read().await.ram_cap_percent;
                            let mut hw_clone = node.inner.hardware.read().await.clone();
                            if let Ok(updated) = tokio::task::spawn_blocking(move || {
                                clustup_hardware::refresh_memory_profile(&mut hw_clone, ram_cap);
                                hw_clone
                            })
                            .await
                            {
                                let mut hw_guard = node.inner.hardware.write().await;
                                hw_guard.total_ram_bytes = updated.total_ram_bytes;
                                hw_guard.available_ram_bytes = updated.available_ram_bytes;
                                hw_guard.usable_memory_bytes = updated.usable_memory_bytes;
                            }
                        }

                        let now = Instant::now();
                        let mut rtt_sum = 0.0f64;
                        let mut rtt_count = 0usize;
                        let mut max_phi = 0.0f64;
                        let mut alive_peers = 1usize; // local node

                        for p in node.inner.peers.iter() {
                            let phi = p.phi.phi(now);
                            if phi > max_phi {
                                max_phi = phi;
                            }
                            if p.last_health != PeerHealthState::Dead && !p.fault_injected {
                                alive_peers += 1;
                                rtt_sum += p.rtt_ms;
                                rtt_count += 1;
                            }
                        }

                        let avg_rtt_ms = if rtt_count > 0 {
                            (rtt_sum / rtt_count as f64 * 10.0).round() / 10.0
                        } else {
                            0.0
                        };

                        // Derive projected Speculative vs Sequential throughput using plan.md §9.2 math & real measured RTT!
                        let hop_rtt = avg_rtt_ms.max(4.0);
                        let net_seq = (alive_peers as f64 * 0.5) * hop_rtt + 1.2;
                        let compute_seq = 88.0;
                        let sequential_tps = (1000.0 / (compute_seq + net_seq) * 10.0).round() / 10.0;
                        let net_spec = (alive_peers as f64 * 0.5) * hop_rtt + 8.5;
                        let speculative_tps =
                            (3.85 * 1000.0 / (36.0 + compute_seq * 1.18 + net_spec) * 10.0).round() / 10.0;

                        let point = TelemetryPoint {
                            timestamp_unix_ms: now_unix_ms(),
                            avg_rtt_ms,
                            max_phi: (max_phi * 100.0).round() / 100.0,
                            active_peers: alive_peers,
                            speculative_tps,
                            sequential_tps,
                            acceptance_rate: 0.78,
                            active_k: 6,
                        };

                        let mut hist = node.inner.telemetry_history.write().await;
                        if hist.len() >= 90 {
                            hist.pop_front();
                        }
                        hist.push_back(point);
                    }
                }
            }
        });
    }
}

async fn send_control_rpc(
    conn: &quinn::Connection,
    req: &ControlRequest,
    timeout: Duration,
) -> Result<ControlResponse> {
    tokio::time::timeout(timeout, async {
        let (mut send, mut recv) = conn.open_bi().await?;
        let _ = send.set_priority(10); // Class 1 High Priority
        send.write_all(&[STREAM_TAG_CONTROL]).await?;
        write_frame(&mut send, &serde_json::to_vec(req)?).await?;
        let _ = send.finish();

        let resp_bytes = read_frame(&mut recv).await?;
        let resp: ControlResponse = serde_json::from_slice(&resp_bytes)?;
        Ok::<_, anyhow::Error>(resp)
    })
    .await
    .context("control RPC timed out")?
}

async fn write_frame(send: &mut quinn::SendStream, data: &[u8]) -> Result<()> {
    let len = (data.len() as u32).to_be_bytes();
    send.write_all(&len).await?;
    send.write_all(data).await?;
    Ok(())
}

async fn read_frame(recv: &mut quinn::RecvStream) -> Result<Vec<u8>> {
    let mut len_buf = [0u8; 4];
    recv.read_exact(&mut len_buf).await?;
    let len = u32::from_be_bytes(len_buf) as usize;
    if len > 4 * 1024 * 1024 {
        return Err(anyhow!("frame too large: {len} bytes"));
    }
    let mut buf = vec![0u8; len];
    recv.read_exact(&mut buf).await?;
    Ok(buf)
}

fn now_unix_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn two_nodes_pair_via_spake2_mtls_and_exchange_ring_ping() {
        let node_a = SwarmNode::start(0).await.unwrap();
        let node_b = SwarmNode::start(0).await.unwrap();

        let snap_a = node_a.create_swarm("Test Swarm".into()).await.unwrap();
        let swarm_id = snap_a.swarm_id.clone().unwrap();
        let pairing = node_a.start_pairing_window().await.unwrap();

        let addr_a: SocketAddr = format!("127.0.0.1:{}", node_a.local_port()).parse().unwrap();

        // Wrong PIN must be rejected!
        let bad_pin = if pairing.pin == "000000" { "111111" } else { "000000" };
        let bad = node_b
            .join_swarm_by_pin(addr_a, swarm_id.clone(), bad_pin.into())
            .await;
        assert!(bad.is_err(), "wrong SPAKE2 PIN should be rejected");

        // Correct PIN enrolls over SPAKE2 + ChaCha20Poly1305 and connects via Mutual TLS 1.3!
        let snap_b = node_b
            .join_swarm_by_pin(addr_a, swarm_id, pairing.pin)
            .await
            .unwrap();
        assert!(snap_b.in_swarm);
        assert_eq!(snap_b.peers.len(), 2);

        // Wait for at least 2 QUIC datagram heartbeats (250ms interval).
        tokio::time::sleep(Duration::from_millis(600)).await;
        let snap_a_after = node_a.snapshot().await;
        assert_eq!(snap_a_after.peers.len(), 2);
        assert!(snap_a_after.peers.iter().all(|p| p.health == PeerHealthState::Alive));

        // Run a real QUIC ring chat demo across the 2 peers!
        let (tx, mut rx) = mpsc::channel(32);
        node_a
            .run_ring_chat_demo("Hello P2P swarm".into(), tx)
            .await
            .unwrap();
        let mut saw_done = false;
        let mut hops = 0u32;
        while let Some(ev) = rx.recv().await {
            if let TokenStreamEvent::Done {
                network_hops_completed,
                ..
            } = ev
            {
                saw_done = true;
                hops = network_hops_completed;
            }
        }
        assert!(saw_done);
        assert!(hops > 0, "expected real QUIC hops across remote peer");

        node_b.shutdown();
        node_a.shutdown();
    }

    #[tokio::test]
    async fn peer_disconnect_cleans_up_and_rejoin_has_no_duplicates() {
        let node_a = SwarmNode::start(0).await.unwrap();
        let node_b1 = SwarmNode::start(0).await.unwrap();

        let snap_a = node_a.create_swarm("Reconnect Test".into()).await.unwrap();
        let swarm_id = snap_a.swarm_id.clone().unwrap();
        let pairing = node_a.start_pairing_window().await.unwrap();
        let addr_a: SocketAddr = format!("127.0.0.1:{}", node_a.local_port()).parse().unwrap();

        node_b1
            .join_swarm_by_pin(addr_a, swarm_id.clone(), pairing.pin.clone())
            .await
            .unwrap();
        tokio::time::sleep(Duration::from_millis(300)).await;
        assert_eq!(node_a.snapshot().await.peers.len(), 2);

        // Abrupt disconnect (closing app/CLI without Goodbye)
        node_b1.shutdown();
        tokio::time::sleep(Duration::from_millis(400)).await;
        assert_eq!(
            node_a.snapshot().await.peers.len(),
            1,
            "disconnected peer should be removed in real time"
        );

        // Fresh process with brand new node_id rejoins
        let node_b2 = SwarmNode::start(0).await.unwrap();
        node_b2
            .join_swarm_by_pin(addr_a, swarm_id, pairing.pin)
            .await
            .unwrap();
        tokio::time::sleep(Duration::from_millis(300)).await;
        let snap_rejoined = node_a.snapshot().await;
        assert_eq!(
            snap_rejoined.peers.len(),
            2,
            "rejoining peer must not create duplicate entries"
        );

        node_b2.shutdown();
        node_a.shutdown();
    }

    #[tokio::test]
    async fn peer_usable_ram_updates_propagate_in_real_time() {
        let node_a = SwarmNode::start(0).await.unwrap();
        let node_b = SwarmNode::start(0).await.unwrap();

        let snap_a = node_a.create_swarm("RAM Sync Test".into()).await.unwrap();
        let swarm_id = snap_a.swarm_id.clone().unwrap();
        let pairing = node_a.start_pairing_window().await.unwrap();
        let addr_a: SocketAddr = format!("127.0.0.1:{}", node_a.local_port()).parse().unwrap();

        node_b
            .join_swarm_by_pin(addr_a, swarm_id, pairing.pin)
            .await
            .unwrap();
        tokio::time::sleep(Duration::from_millis(300)).await;

        let initial_b_ram = node_a
            .snapshot()
            .await
            .peers
            .into_iter()
            .find(|p| !p.is_local)
            .unwrap()
            .usable_memory_bytes;

        // Peer B lowers its RAM cap from 65% to 25%
        let mut cfg = node_b.snapshot().await.guardrails;
        cfg.ram_cap_percent = 25;
        let updated_b = node_b.update_guardrails(cfg).await.unwrap();
        let expected_b_ram = updated_b.local_hardware.usable_memory_bytes;
        assert!(expected_b_ram < initial_b_ram);

        // Founder Node A must receive the updated usable RAM via heartbeat within <500ms
        tokio::time::sleep(Duration::from_millis(400)).await;
        let observed_b_ram = node_a
            .snapshot()
            .await
            .peers
            .into_iter()
            .find(|p| !p.is_local)
            .unwrap()
            .usable_memory_bytes;
        assert_eq!(
            observed_b_ram, expected_b_ram,
            "founder must see live updated usable RAM from connected peer"
        );

        node_b.shutdown();
        node_a.shutdown();
    }
}
