use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum ModelTier {
    Starter,
    DormSwarm,
    CodingSwarm,
    LabPowerhouse,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ModelCatalogEntry {
    pub id: String,
    pub name: String,
    pub tier: ModelTier,
    pub draft_model: String,
    pub draft_size_gb: f64,
    pub target_repo_id: String,
    pub target_gguf_file: String,
    pub total_layers: u32,
    pub target_size_gb: f64,
    pub kv_cache_gb_at_4k: f64,
    pub hidden_dim: u32,
    pub quantization: String,
    pub recommended_ram_label: String,
    pub description: String,
}

impl ModelCatalogEntry {
    pub fn total_primary_bytes(&self) -> u64 {
        ((self.target_size_gb + self.kv_cache_gb_at_4k) * 1024.0 * 1024.0 * 1024.0) as u64
    }

    pub fn per_layer_bytes(&self) -> u64 {
        self.total_primary_bytes() / self.total_layers.max(1) as u64
    }

    pub fn draft_bytes(&self) -> u64 {
        (self.draft_size_gb * 1024.0 * 1024.0 * 1024.0) as u64
    }
}

/// Curated matching-tokenizer Draft + Target pairs from plan.md §7.4 & §9.1.
pub fn verified_model_catalog() -> Vec<ModelCatalogEntry> {
    vec![
        ModelCatalogEntry {
            id: "qwen2.5-7b".into(),
            name: "Qwen2.5-7B Instruct".into(),
            tier: ModelTier::Starter,
            draft_model: "Qwen2.5-0.5B-Instruct-Q4_K_M".into(),
            draft_size_gb: 0.40,
            target_repo_id: "Qwen/Qwen2.5-7B-Instruct-GGUF".into(),
            target_gguf_file: "qwen2.5-7b-instruct-q4_k_m.gguf".into(),
            total_layers: 28,
            target_size_gb: 4.70,
            kv_cache_gb_at_4k: 0.45,
            hidden_dim: 3584,
            quantization: "Q4_K_M".into(),
            recommended_ram_label: "8–16 GB swarm".into(),
            description: "Fast 2-laptop starter swarm with full 100% hot-standby failover even on modest machines.".into(),
        },
        ModelCatalogEntry {
            id: "qwen2.5-14b".into(),
            name: "Qwen2.5-14B Instruct".into(),
            tier: ModelTier::Starter,
            draft_model: "Qwen2.5-0.5B-Instruct-Q4_K_M".into(),
            draft_size_gb: 0.40,
            target_repo_id: "Qwen/Qwen2.5-14B-Instruct-GGUF".into(),
            target_gguf_file: "qwen2.5-14b-instruct-q4_k_m.gguf".into(),
            total_layers: 48,
            target_size_gb: 9.00,
            kv_cache_gb_at_4k: 0.78,
            hidden_dim: 5120,
            quantization: "Q4_K_M".into(),
            recommended_ram_label: "16–24 GB swarm".into(),
            description: "Balanced reasoning model; hits 100% Green Hot-Standby across 3 everyday 16 GB laptops.".into(),
        },
        ModelCatalogEntry {
            id: "qwen2.5-32b".into(),
            name: "Qwen2.5-32B Instruct".into(),
            tier: ModelTier::DormSwarm,
            draft_model: "Qwen2.5-1.5B-Instruct-Q4_K_M".into(),
            draft_size_gb: 1.10,
            target_repo_id: "Qwen/Qwen2.5-32B-Instruct-GGUF".into(),
            target_gguf_file: "qwen2.5-32b-instruct-q4_k_m.gguf".into(),
            total_layers: 64,
            target_size_gb: 19.90,
            kv_cache_gb_at_4k: 1.02,
            hidden_dim: 5120,
            quantization: "Q4_K_M".into(),
            recommended_ram_label: "24–50 GB swarm".into(),
            description: "Flagship 3–4 laptop dorm swarm model with ~2.89x speculative speedup over Wi-Fi.".into(),
        },
        ModelCatalogEntry {
            id: "qwen2.5-coder-32b".into(),
            name: "Qwen2.5-Coder-32B Instruct".into(),
            tier: ModelTier::CodingSwarm,
            draft_model: "Qwen2.5-Coder-1.5B-Instruct-Q4_K_M".into(),
            draft_size_gb: 1.10,
            target_repo_id: "Qwen/Qwen2.5-Coder-32B-Instruct-GGUF".into(),
            target_gguf_file: "qwen2.5-coder-32b-instruct-q4_k_m.gguf".into(),
            total_layers: 64,
            target_size_gb: 19.90,
            kv_cache_gb_at_4k: 1.02,
            hidden_dim: 5120,
            quantization: "Q4_K_M".into(),
            recommended_ram_label: "24–48 GB swarm".into(),
            description: "Specialized code-generation swarm with matching Coder-1.5B draft tokenizer for high acceptance.".into(),
        },
        ModelCatalogEntry {
            id: "llama-3.3-70b".into(),
            name: "Llama-3.3-70B Instruct".into(),
            tier: ModelTier::LabPowerhouse,
            draft_model: "Llama-3.2-1B-Instruct-Q4_K_M".into(),
            draft_size_gb: 0.80,
            target_repo_id: "bartowski/Llama-3.3-70B-Instruct-GGUF".into(),
            target_gguf_file: "Llama-3.3-70B-Instruct-Q4_K_M.gguf".into(),
            total_layers: 80,
            target_size_gb: 42.50,
            kv_cache_gb_at_4k: 1.30,
            hidden_dim: 8192,
            quantization: "Q4_K_M".into(),
            recommended_ram_label: "48–96 GB swarm".into(),
            description: "4+ laptop lab powerhouse using Sparse HTTP-Range fetching so no single SSD stores 42.5 GB.".into(),
        },
    ]
}
