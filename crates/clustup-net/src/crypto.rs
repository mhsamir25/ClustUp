use anyhow::{anyhow, Context, Result};
use chacha20poly1305::aead::{Aead, KeyInit};
use chacha20poly1305::{ChaCha20Poly1305, Nonce};
use ed25519_dalek::SigningKey;
use rand::rngs::OsRng;
use rand::RngCore;
use rcgen::{
    BasicConstraints, Certificate, CertificateParams, DistinguishedName, DnType,
    ExtendedKeyUsagePurpose, IsCa, KeyPair, KeyUsagePurpose, SanType,
};
use rustls::client::danger::{HandshakeSignatureValid, ServerCertVerified, ServerCertVerifier};
use rustls::pki_types::{CertificateDer, PrivateKeyDer, ServerName, UnixTime};
use rustls::server::WebPkiClientVerifier;
use rustls::{DigitallySignedStruct, RootCertStore, SignatureScheme};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::sync::Arc;

pub const ALPN_MESH: &[u8] = b"clustup-mesh/1";
pub const ALPN_ENROLL: &[u8] = b"clustup-enroll/1";
pub const SWARM_SERVER_NAME: &str = "clustup.swarm";

#[derive(Clone)]
pub struct NodeIdentity {
    pub node_id_hex: String,
    pub short_id: String,
}

impl NodeIdentity {
    pub fn generate() -> Self {
        let mut rng = OsRng;
        let signing = SigningKey::generate(&mut rng);
        let pub_bytes = signing.verifying_key().to_bytes();
        let node_id_hex = hex::encode(pub_bytes);
        let short_id = node_id_hex.chars().take(8).collect();
        Self {
            node_id_hex,
            short_id,
        }
    }
}

/// Swarm Root CA held by the founding peer (and any peer authorized to admit new peers).
pub struct SwarmCa {
    pub ca_cert_pem: String,
    pub ca_key_pem: String,
    ca_cert: Certificate,
    ca_key: KeyPair,
}

impl SwarmCa {
    pub fn generate(swarm_id: &str) -> Result<Self> {
        let mut params = CertificateParams::default();
        params.is_ca = IsCa::Ca(BasicConstraints::Unconstrained);
        let mut dn = DistinguishedName::new();
        dn.push(DnType::CommonName, format!("ClustUp Swarm CA {swarm_id}"));
        params.distinguished_name = dn;
        params.key_usages = vec![
            KeyUsagePurpose::KeyCertSign,
            KeyUsagePurpose::CrlSign,
            KeyUsagePurpose::DigitalSignature,
        ];

        let ca_key = KeyPair::generate()?;
        let ca_cert = params.self_signed(&ca_key)?;
        let ca_cert_pem = ca_cert.pem();
        let ca_key_pem = ca_key.serialize_pem();

        Ok(Self {
            ca_cert_pem,
            ca_key_pem,
            ca_cert,
            ca_key,
        })
    }

    pub fn from_pem(ca_cert_pem: &str, ca_key_pem: &str) -> Result<Self> {
        let ca_key = KeyPair::from_pem(ca_key_pem)?;
        let params = CertificateParams::from_ca_cert_pem(ca_cert_pem)?;
        let ca_cert = params.self_signed(&ca_key)?;
        Ok(Self {
            ca_cert_pem: ca_cert_pem.to_string(),
            ca_key_pem: ca_key_pem.to_string(),
            ca_cert,
            ca_key,
        })
    }

    /// Issue a Swarm-CA-signed leaf certificate valid for both QUIC server and mTLS client auth.
    pub fn issue_peer_cert(&self, node_id_hex: &str) -> Result<PeerCertBundle> {
        let mut params = CertificateParams::new(vec![SWARM_SERVER_NAME.to_string()])?;
        let mut dn = DistinguishedName::new();
        dn.push(DnType::CommonName, node_id_hex.to_string());
        params.distinguished_name = dn;
        params.subject_alt_names = vec![SanType::DnsName(SWARM_SERVER_NAME.try_into()?)];
        params.key_usages = vec![
            KeyUsagePurpose::DigitalSignature,
            KeyUsagePurpose::KeyEncipherment,
        ];
        params.extended_key_usages = vec![
            ExtendedKeyUsagePurpose::ServerAuth,
            ExtendedKeyUsagePurpose::ClientAuth,
        ];

        let peer_key = KeyPair::generate()?;
        let peer_cert = params.signed_by(&peer_key, &self.ca_cert, &self.ca_key)?;

        Ok(PeerCertBundle {
            ca_cert_pem: self.ca_cert_pem.clone(),
            cert_pem: peer_cert.pem(),
            key_pem: peer_key.serialize_pem(),
        })
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PeerCertBundle {
    pub ca_cert_pem: String,
    pub cert_pem: String,
    pub key_pem: String,
}

impl PeerCertBundle {
    /// Generate a standalone self-signed bundle for an idle node not yet in a swarm.
    pub fn generate_ephemeral(node_id_hex: &str) -> Result<Self> {
        let ca = SwarmCa::generate("ephemeral")?;
        ca.issue_peer_cert(node_id_hex)
    }

    pub fn cert_der(&self) -> Result<CertificateDer<'static>> {
        pem_to_cert_der(&self.cert_pem)
    }

    pub fn ca_cert_der(&self) -> Result<CertificateDer<'static>> {
        pem_to_cert_der(&self.ca_cert_pem)
    }

    pub fn key_der(&self) -> Result<PrivateKeyDer<'static>> {
        pem_to_key_der(&self.key_pem)
    }
}

fn pem_to_cert_der(pem: &str) -> Result<CertificateDer<'static>> {
    let body = extract_pem_body(pem, "CERTIFICATE")?;
    Ok(CertificateDer::from(body))
}

fn pem_to_key_der(pem: &str) -> Result<PrivateKeyDer<'static>> {
    let body = extract_pem_body(pem, "PRIVATE KEY")?;
    Ok(PrivateKeyDer::Pkcs8(body.into()))
}

fn extract_pem_body(pem: &str, label: &str) -> Result<Vec<u8>> {
    use base64::Engine;
    let begin = format!("-----BEGIN {label}-----");
    let end = format!("-----END {label}-----");
    let start_idx = pem
        .find(&begin)
        .ok_or_else(|| anyhow!("missing PEM header {begin}"))?
        + begin.len();
    let end_idx = pem[start_idx..]
        .find(&end)
        .ok_or_else(|| anyhow!("missing PEM footer {end}"))?
        + start_idx;
    let b64: String = pem[start_idx..end_idx]
        .chars()
        .filter(|c| !c.is_whitespace())
        .collect();
    base64::engine::general_purpose::STANDARD
        .decode(b64)
        .context("failed to decode PEM base64")
}

/// Build QUIC ServerConfig allowing mTLS (`clustup-mesh/1`) AND unauthenticated pairing (`clustup-enroll/1`).
/// The application layer strictly requires a verified mTLS client cert for every `clustup-mesh/1` connection!
pub fn build_quic_server_config(bundle: &PeerCertBundle) -> Result<quinn::ServerConfig> {
    let _ = rustls::crypto::ring::default_provider().install_default();

    let mut roots = RootCertStore::empty();
    roots.add(bundle.ca_cert_der()?)?;

    let client_verifier = WebPkiClientVerifier::builder(Arc::new(roots))
        .allow_unauthenticated()
        .build()
        .context("failed to build WebPkiClientVerifier")?;

    let mut tls_cfg = rustls::ServerConfig::builder()
        .with_client_cert_verifier(client_verifier)
        .with_single_cert(vec![bundle.cert_der()?], bundle.key_der()?)
        .context("failed to build rustls ServerConfig")?;

    tls_cfg.alpn_protocols = vec![ALPN_MESH.to_vec(), ALPN_ENROLL.to_vec()];

    let quic_crypto = quinn::crypto::rustls::QuicServerConfig::try_from(tls_cfg)?;
    let mut server_cfg = quinn::ServerConfig::with_crypto(Arc::new(quic_crypto));
    server_cfg.transport_config(Arc::new(wifi_transport_config()));
    Ok(server_cfg)
}

/// Build strict Mutual TLS 1.3 ClientConfig for operational `clustup-mesh/1` connections.
pub fn build_mesh_client_config(bundle: &PeerCertBundle) -> Result<quinn::ClientConfig> {
    let _ = rustls::crypto::ring::default_provider().install_default();

    let mut roots = RootCertStore::empty();
    roots.add(bundle.ca_cert_der()?)?;

    let mut tls_cfg = rustls::ClientConfig::builder()
        .with_root_certificates(roots)
        .with_client_auth_cert(vec![bundle.cert_der()?], bundle.key_der()?)
        .context("failed to build mTLS ClientConfig")?;

    tls_cfg.alpn_protocols = vec![ALPN_MESH.to_vec()];

    let quic_crypto = quinn::crypto::rustls::QuicClientConfig::try_from(tls_cfg)?;
    let mut client_cfg = quinn::ClientConfig::new(Arc::new(quic_crypto));
    client_cfg.transport_config(Arc::new(wifi_transport_config()));
    Ok(client_cfg)
}

/// Build enrollment-only QUIC ClientConfig (`ALPN = clustup-enroll/1`).
/// Transport identity is authenticated immediately inside the stream via SPAKE2 PAKE or 256-bit Invite Token AEAD.
pub fn build_enroll_client_config() -> Result<quinn::ClientConfig> {
    let _ = rustls::crypto::ring::default_provider().install_default();

    let mut tls_cfg = rustls::ClientConfig::builder()
        .dangerous()
        .with_custom_certificate_verifier(Arc::new(EnrollSkipServerVerifier))
        .with_no_client_auth();

    tls_cfg.alpn_protocols = vec![ALPN_ENROLL.to_vec()];

    let quic_crypto = quinn::crypto::rustls::QuicClientConfig::try_from(tls_cfg)?;
    let mut client_cfg = quinn::ClientConfig::new(Arc::new(quic_crypto));
    client_cfg.transport_config(Arc::new(wifi_transport_config()));
    Ok(client_cfg)
}

/// QUIC transport configuration tuned for jittery consumer Wi-Fi (plan.md §7.3.2).
pub fn wifi_transport_config() -> quinn::TransportConfig {
    let mut transport = quinn::TransportConfig::default();
    transport.keep_alive_interval(Some(std::time::Duration::from_millis(400)));
    if let Ok(timeout) = std::time::Duration::from_millis(3500).try_into() {
        transport.max_idle_timeout(Some(timeout));
    }
    transport.datagram_receive_buffer_size(Some(128 * 1024));
    transport.datagram_send_buffer_size(128 * 1024);
    transport.max_concurrent_bidi_streams(64u32.into());
    transport.max_concurrent_uni_streams(64u32.into());
    transport.congestion_controller_factory(Arc::new(quinn::congestion::BbrConfig::default()));
    transport
}

/// AEAD encrypt with ChaCha20-Poly1305 using a 32-byte symmetric key (from SPAKE2 or SHA-256(invite)).
pub fn aead_encrypt(key_32: &[u8; 32], plaintext: &[u8]) -> Result<(Vec<u8>, [u8; 12])> {
    let cipher = ChaCha20Poly1305::new(key_32.into());
    let mut nonce_bytes = [0u8; 12];
    OsRng.fill_bytes(&mut nonce_bytes);
    let nonce = Nonce::from_slice(&nonce_bytes);
    let ciphertext = cipher
        .encrypt(nonce, plaintext)
        .map_err(|_| anyhow!("AEAD encryption failed"))?;
    Ok((ciphertext, nonce_bytes))
}

pub fn aead_decrypt(key_32: &[u8; 32], nonce_bytes: &[u8; 12], ciphertext: &[u8]) -> Result<Vec<u8>> {
    let cipher = ChaCha20Poly1305::new(key_32.into());
    let nonce = Nonce::from_slice(nonce_bytes);
    cipher
        .decrypt(nonce, ciphertext)
        .map_err(|_| anyhow!("authentication failed (invalid PIN or invite token)"))
}

pub fn derive_key_32(material: &[u8]) -> [u8; 32] {
    let digest = Sha256::digest(material);
    let mut out = [0u8; 32];
    out.copy_from_slice(&digest[..32]);
    out
}

pub fn random_hex(num_bytes: usize) -> String {
    let mut buf = vec![0u8; num_bytes];
    OsRng.fill_bytes(&mut buf);
    hex::encode(buf)
}

pub fn generate_6_digit_pin() -> String {
    let mut buf = [0u8; 4];
    OsRng.fill_bytes(&mut buf);
    let n = u32::from_be_bytes(buf) % 1_000_000;
    format!("{n:06}")
}

/// Custom certificate verifier used ONLY during the initial `clustup-enroll/1` PAKE handshake
/// (before the joining peer has received the Swarm Root CA certificate).
#[derive(Debug)]
struct EnrollSkipServerVerifier;

impl ServerCertVerifier for EnrollSkipServerVerifier {
    fn verify_server_cert(
        &self,
        _end_entity: &CertificateDer<'_>,
        _intermediates: &[CertificateDer<'_>],
        _server_name: &ServerName<'_>,
        _ocsp_response: &[u8],
        _now: UnixTime,
    ) -> std::result::Result<ServerCertVerified, rustls::Error> {
        Ok(ServerCertVerified::assertion())
    }

    fn verify_tls12_signature(
        &self,
        _message: &[u8],
        _cert: &CertificateDer<'_>,
        _dss: &DigitallySignedStruct,
    ) -> std::result::Result<HandshakeSignatureValid, rustls::Error> {
        Ok(HandshakeSignatureValid::assertion())
    }

    fn verify_tls13_signature(
        &self,
        _message: &[u8],
        _cert: &CertificateDer<'_>,
        _dss: &DigitallySignedStruct,
    ) -> std::result::Result<HandshakeSignatureValid, rustls::Error> {
        Ok(HandshakeSignatureValid::assertion())
    }

    fn supported_verify_schemes(&self) -> Vec<SignatureScheme> {
        vec![
            SignatureScheme::ECDSA_NISTP256_SHA256,
            SignatureScheme::ECDSA_NISTP384_SHA384,
            SignatureScheme::ED25519,
            SignatureScheme::RSA_PSS_SHA256,
            SignatureScheme::RSA_PKCS1_SHA256,
        ]
    }
}
