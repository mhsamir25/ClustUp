use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct LayerRange {
    pub start: u32,
    pub end: u32, // exclusive
}

impl LayerRange {
    pub fn len(&self) -> u32 {
        self.end.saturating_sub(self.start)
    }

    pub fn is_empty(&self) -> bool {
        self.len() == 0
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LayerAssignment {
    pub node_id: String,
    pub hostname: String,
    pub primary: LayerRange,
    pub standby: Vec<LayerRange>,
    pub primary_bytes: u64,
    pub standby_bytes: u64,
    pub usable_bytes: u64,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum CoverageStatus {
    FullHotStandby,
    PartialStandby,
    ZeroRedundancy,
    InsufficientMemory,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ShardPlan {
    pub topology_epoch: u64,
    pub model_id: String,
    pub total_layers: u32,
    pub assignments: Vec<LayerAssignment>,
    pub covered_standby_layers: u32,
    pub standby_coverage_ratio: f64,
    pub status: CoverageStatus,
    pub total_required_bytes: u64,
    pub total_usable_bytes: u64,
    pub deficit_bytes: u64,
}