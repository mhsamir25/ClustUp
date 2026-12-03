use anyhow::{anyhow, Context, Result};
use clustup_core::{DiscoveredPeer, HardwareProfile};
use mdns_sd::{ServiceDaemon, ServiceEvent, ServiceInfo};
use serde::{Deserialize, Serialize};
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::sync::Arc;
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tokio::net::UdpSocket;
use tokio::sync::{mpsc, RwLock};
use tokio_util::sync::CancellationToken;
use tracing::{debug, info, warn};

pub const MDNS_SERVICE_TYPE: &str = "_clustup._udp.local.";
pub const UDP_BEACON_PORT: u16 = 45353;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct JoinUri {
    pub addr: SocketAddr,
    pub swarm_id: String,
    pub invite_token: Option<String>,
    pub pin: Option<String>,
}

impl JoinUri {
    /// Format a `clustup://<ip>:<port>?swarm=<id>&invite=<token>` join link (plan.md §7.2).
    pub fn format_invite(addr: SocketAddr, swarm_id: &str, invite_token: &str) -> String {
        format!("clustup://{addr}?swarm={swarm_id}&invite={invite_token}")
    }

    pub fn parse(raw: &str) -> Result<Self> {
        let trimmed = raw.trim();
        let rest = trimmed
            .strip_prefix("clustup://")
            .ok_or_else(|| anyhow!("join link must start with clustup://"))?;

        let (host_port, query) = rest
            .split_once('?')
            .ok_or_else(|| anyhow!("join link missing ?swarm=... query parameters"))?;

        let addr: SocketAddr = host_port
            .parse()
            .with_context(|| format!("invalid peer socket address '{host_port}'"))?;

        let mut swarm_id = None;
        let mut invite_token = None;
        let mut pin = None;

        for pair in query.split('&') {
            if let Some((k, v)) = pair.split_once('=') {
                match k {
                    "swarm" => swarm_id = Some(v.to_string()),
                    "invite" => invite_token = Some(v.to_string()),
                    "pin" => pin = Some(v.to_string()),
                    _ => {}
                }
            }
        }

        let swarm_id = swarm_id
            .filter(|s| !s.is_empty())
            .ok_or_else(|| anyhow!("join link missing swarm id"))?;

        Ok(Self {
            addr,
            swarm_id,
            invite_token,
            pin,
        })
    }
}

/// Enumerate non-loopback local IPv4 LAN addresses across macOS, Windows, and Linux.
pub fn local_lan_ipv4s() -> Vec<Ipv4Addr> {
    let mut ips = Vec::new();
    if let Ok(ifaces) = if_addrs::get_if_addrs() {
        for iface in ifaces {
            if iface.is_loopback() {
                continue;
            }
            if let IpAddr::V4(v4) = iface.ip() {
                if !v4.is_link_local() && !v4.is_unspecified() && !ips.contains(&v4) {
                    ips.push(v4);
                }
            }
        }
    }
    if ips.is_empty() {
        ips.push(Ipv4Addr::LOCALHOST);
    }
    ips
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct UdpBeaconPayload {
    v: u8,
    node_id_prefix: String,
    hostname: String,
    swarm_id: String,
    quic_port: u16,
    usable_mem_mb: u64,
    bw_gbps: f32,
    acc: String,
}

pub struct DiscoveryHandle {
    cancel: CancellationToken,
    mdns: Option<ServiceDaemon>,
    registered_fullname: Option<String>,
}

impl DiscoveryHandle {
    pub fn stop(&mut self) {
        self.cancel.cancel();
        if let (Some(mdns), Some(fullname)) = (&self.mdns, self.registered_fullname.take()) {
            let _ = mdns.unregister(&fullname);
        }
    }
}

impl Drop for DiscoveryHandle {
    fn drop(&mut self) {
        self.stop();
    }
}

/// Start 3-layer LAN discovery (mDNS-SD + directed UDP broadcast beacon).
/// Publishes our own presence when `swarm_id` is `Some(...)`, and always browses for nearby peers.
pub fn start_discovery(
    initial_profile: HardwareProfile,
    live_hardware: Arc<RwLock<HardwareProfile>>,
    quic_port: u16,
    swarm_id: Option<String>,
    tx: mpsc::Sender<DiscoveredPeer>,
) -> DiscoveryHandle {
    let cancel = CancellationToken::new();
    let mut mdns_daemon = None;
    let mut registered_fullname = None;

    let profile = initial_profile;
    let my_prefix = profile.short_id.clone();

    // Layer 1: mDNS-SD (`_clustup._udp.local.`)
    match ServiceDaemon::new() {
        Ok(daemon) => {
            if let Some(ref sid) = swarm_id {
                let instance_name = format!("clustup-{}", profile.short_id);
                let host_label = sanitize_mdns_hostname(&profile.hostname);
                let usable_mb = (profile.usable_memory_bytes / (1024 * 1024)).to_string();
                let bw_str = format!("{:.1}", profile.measured_bw_gbps);
                let acc_tag = profile.accelerator.short_tag();
                let props = [
                    ("v", "1"),
                    ("id", profile.short_id.as_str()),
                    ("host", profile.hostname.as_str()),
                    ("swarm", sid.as_str()),
                    ("mem_mb", usable_mb.as_str()),
                    ("bw", bw_str.as_str()),
                    ("acc", acc_tag),
                ];

                match ServiceInfo::new(
                    MDNS_SERVICE_TYPE,
                    &instance_name,
                    &format!("{host_label}.local."),
                    "",
                    quic_port,
                    &props[..],
                ) {
                    Ok(info) => {
                        let info = info.enable_addr_auto();
                        let fullname = info.get_fullname().to_string();
                        if let Err(err) = daemon.register(info) {
                            warn!("mDNS register failed (continuing with UDP/direct fallback): {err}");
                        } else {
                            info!("mDNS registered {fullname} on port {quic_port}");
                            registered_fullname = Some(fullname);
                        }
                    }
                    Err(err) => warn!("mDNS ServiceInfo build failed: {err}"),
                }
            }

            if let Ok(receiver) = daemon.browse(MDNS_SERVICE_TYPE) {
                let tx_mdns = tx.clone();
                let cancel_mdns = cancel.clone();
                let own_id = my_prefix.clone();
                tokio::spawn(async move {
                    loop {
                        tokio::select! {
                            _ = cancel_mdns.cancelled() => break,
                            ev = receiver.recv_async() => {
                                let Ok(ev) = ev else { break };
                                if let ServiceEvent::ServiceResolved(info) = ev {
                                    let props = info.get_properties();
                                    let id = props.get_property_val_str("id").unwrap_or("").to_string();
                                    if id.is_empty() || id == own_id {
                                        continue;
                                    }
                                    let peer_swarm = props.get_property_val_str("swarm").unwrap_or("").to_string();
                                    let hostname = props
                                        .get_property_val_str("host")
                                        .map(|s| s.to_string())
                                        .unwrap_or_else(|| info.get_hostname().trim_end_matches(".local.").to_string());
                                    let usable_mem_mb = props
                                        .get_property_val_str("mem_mb")
                                        .and_then(|s| s.parse().ok())
                                        .unwrap_or(4096);
                                    let bw_gbps = props
                                        .get_property_val_str("bw")
                                        .and_then(|s| s.parse().ok())
                                        .unwrap_or(50.0);
                                    let accelerator = props
                                        .get_property_val_str("acc")
                                        .unwrap_or("cpu")
                                        .to_string();

                                    // Prefer IPv4 LAN address for maximum cross-OS QUIC compatibility.
                                    let ip = info
                                        .get_addresses()
                                        .iter()
                                        .find(|ip| ip.is_ipv4() && !ip.is_loopback())
                                        .or_else(|| info.get_addresses().iter().next())
                                        .copied();

                                    if let Some(ip) = ip {
                                        let peer = DiscoveredPeer {
                                            node_id_prefix: id,
                                            hostname,
                                            swarm_id: peer_swarm,
                                            addr: SocketAddr::new(ip, info.get_port()),
                                            usable_mem_mb,
                                            bw_gbps,
                                            accelerator,
                                            source: "mdns".to_string(),
                                            last_seen_unix_ms: now_unix_ms(),
                                        };
                                        let _ = tx_mdns.send(peer).await;
                                    }
                                }
                            }
                        }
                    }
                });
            }

            mdns_daemon = Some(daemon);
        }
        Err(err) => {
            warn!("mDNS daemon unavailable (continuing with UDP broadcast + direct join): {err}");
        }
    }

    // Layer 2: Directed LAN UDP Broadcast Beacon (catches campus routers that block multicast)
    let cancel_udp = cancel.clone();
    let tx_udp = tx;
    tokio::spawn(async move {
        let bind_addr = SocketAddr::new(IpAddr::V4(Ipv4Addr::UNSPECIFIED), UDP_BEACON_PORT);
        let socket = match UdpSocket::bind(bind_addr).await {
            Ok(s) => s,
            Err(_) => {
                // If another local instance holds 45353 (e.g., 2 peers on same laptop!), bind ephemeral for sending.
                match UdpSocket::bind("0.0.0.0:0").await {
                    Ok(s) => s,
                    Err(e) => {
                        debug!("UDP beacon bind skipped: {e}");
                        return;
                    }
                }
            }
        };
        let _ = socket.set_broadcast(true);

        let mut buf = [0u8; 1024];
        let mut tick = tokio::time::interval(Duration::from_secs(3));
        let broadcast_target = SocketAddr::new(IpAddr::V4(Ipv4Addr::BROADCAST), UDP_BEACON_PORT);

        loop {
            tokio::select! {
                _ = cancel_udp.cancelled() => break,
                _ = tick.tick() => {
                    if let Some(ref sid) = swarm_id {
                        let hw = live_hardware.read().await.clone();
                        let beacon = UdpBeaconPayload {
                            v: 1,
                            node_id_prefix: hw.short_id.clone(),
                            hostname: hw.hostname.clone(),
                            swarm_id: sid.clone(),
                            quic_port,
                            usable_mem_mb: hw.usable_memory_bytes / (1024 * 1024),
                            bw_gbps: hw.measured_bw_gbps,
                            acc: hw.accelerator.short_tag().to_string(),
                        };
                        if let Ok(bytes) = serde_json::to_vec(&beacon) {
                            let _ = socket.send_to(&bytes, broadcast_target).await;
                        }
                    }
                }
                recv = socket.recv_from(&mut buf) => {
                    let Ok((len, src)) = recv else { continue };
                    let Ok(beacon) = serde_json::from_slice::<UdpBeaconPayload>(&buf[..len]) else {
                        continue;
                    };
                    if beacon.node_id_prefix == my_prefix {
                        continue;
                    }
                    let peer = DiscoveredPeer {
                        node_id_prefix: beacon.node_id_prefix,
                        hostname: beacon.hostname,
                        swarm_id: beacon.swarm_id,
                        addr: SocketAddr::new(src.ip(), beacon.quic_port),
                        usable_mem_mb: beacon.usable_mem_mb,
                        bw_gbps: beacon.bw_gbps,
                        accelerator: beacon.acc,
                        source: "udp_broadcast".to_string(),
                        last_seen_unix_ms: now_unix_ms(),
                    };
                    let _ = tx_udp.send(peer).await;
                }
            }
        }
    });

    DiscoveryHandle {
        cancel,
        mdns: mdns_daemon,
        registered_fullname,
    }
}

fn sanitize_mdns_hostname(name: &str) -> String {
    let cleaned: String = name
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '-' { c } else { '-' })
        .collect();
    if cleaned.is_empty() {
        "clustup-node".to_string()
    } else {
        cleaned
    }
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

    #[test]
    fn parses_join_uri_roundtrip() {
        let addr: SocketAddr = "192.168.1.42:51820".parse().unwrap();
        let uri = JoinUri::format_invite(addr, "a1b2c3d4e5f60708", "deadbeef1234");
        let parsed = JoinUri::parse(&uri).unwrap();
        assert_eq!(parsed.addr, addr);
        assert_eq!(parsed.swarm_id, "a1b2c3d4e5f60708");
        assert_eq!(parsed.invite_token.as_deref(), Some("deadbeef1234"));
    }
}
