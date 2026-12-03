use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::catalog::ModelCatalogEntry;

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

#[derive(Debug, Clone)]
pub struct PlannerNodeInput {
    pub node_id: String,
    pub hostname: String,
    pub usable_memory_bytes: u64,
    pub measured_bw_gbps: f32,
    pub is_entry: bool,
}

#[derive(Debug, Error)]
pub enum PlanError {
    #[error("no alive peers available for planning")]
    NoPeers,
}

/// Deterministic Hamilton + Split-Standby Overlap Planner
pub struct MemoryWeightedOverlapStrategy;

impl MemoryWeightedOverlapStrategy {
    pub fn compute_plan(
        topology_epoch: u64,
        model: &ModelCatalogEntry,
        mut nodes: Vec<PlannerNodeInput>,
    ) -> Result<ShardPlan, PlanError> {
        if nodes.is_empty() {
            return Err(PlanError::NoPeers);
        }

        // Deterministic ordering: Entry node first (Stage 0), then sorted by node_id.
        nodes.sort_by(|a, b| b.is_entry.cmp(&a.is_entry).then(a.node_id.cmp(&b.node_id)));

        let total_layers = model.total_layers;
        let per_layer_bytes = model.per_layer_bytes().max(1);
        let draft_bytes = model.draft_bytes();

        // Effective budget after reserving local draft model on entry node.
        let budgets: Vec<u64> = nodes
            .iter()
            .map(|n| {
                if n.is_entry {
                    n.usable_memory_bytes.saturating_sub(draft_bytes)
                } else {
                    n.usable_memory_bytes
                }
            })
            .collect();

        let total_usable: u64 = budgets.iter().sum();
        let total_required = per_layer_bytes * total_layers as u64;

        if total_usable < total_required {
            return Ok(ShardPlan {
                topology_epoch,
                model_id: model.id.clone(),
                total_layers,
                assignments: nodes
                    .iter()
                    .map(|n| LayerAssignment {
                        node_id: n.node_id.clone(),
                        hostname: n.hostname.clone(),
                        primary: LayerRange { start: 0, end: 0 },
                        standby: vec![],
                        primary_bytes: 0,
                        standby_bytes: 0,
                        usable_bytes: n.usable_memory_bytes,
                    })
                    .collect(),
                covered_standby_layers: 0,
                standby_coverage_ratio: 0.0,
                status: CoverageStatus::InsufficientMemory,
                total_required_bytes: total_required,
                total_usable_bytes: total_usable,
                deficit_bytes: total_required - total_usable,
            });
        }

        // Weighted score combines usable memory (70%) and bandwidth weight (30%), clamped by max layers that fit in RAM.
        let max_layers_per_node: Vec<u32> = budgets
            .iter()
            .map(|&b| (b / per_layer_bytes).min(total_layers as u64) as u32)
            .collect();

        let total_bw: f64 = nodes
            .iter()
            .map(|n| n.measured_bw_gbps.max(10.0) as f64)
            .sum();

        let weights: Vec<f64> = nodes
            .iter()
            .enumerate()
            .map(|(idx, n)| {
                let mem_share = budgets[idx] as f64 / total_usable.max(1) as f64;
                let bw_share = (n.measured_bw_gbps.max(10.0) as f64) / total_bw.max(1.0);
                0.70 * mem_share + 0.30 * bw_share
            })
            .collect();

        // Hamilton largest-remainder allocation bounded by each node's RAM cap.
        let mut counts = vec![0u32; nodes.len()];
        let mut remainders = vec![0.0f64; nodes.len()];
        let mut assigned = 0u32;

        for i in 0..nodes.len() {
            let exact = weights[i] * total_layers as f64;
            let floor = (exact.floor() as u32).min(max_layers_per_node[i]);
            counts[i] = floor;
            remainders[i] = exact - floor as f64;
            assigned += floor;
        }

        // Distribute remaining layers by largest remainder among nodes with spare RAM capacity.
        while assigned < total_layers {
            let mut best_idx = None;
            let mut best_rem = -1.0f64;
            for i in 0..nodes.len() {
                if counts[i] < max_layers_per_node[i] && remainders[i] > best_rem {
                    best_rem = remainders[i];
                    best_idx = Some(i);
                }
            }
            if let Some(idx) = best_idx {
                counts[idx] += 1;
                remainders[idx] = -1.0;
                assigned += 1;
            } else {
                // Fallback: any node with spare layer slots
                let mut placed = false;
                for i in 0..nodes.len() {
                    if counts[i] < max_layers_per_node[i] {
                        counts[i] += 1;
                        assigned += 1;
                        placed = true;
                        break;
                    }
                }
                if !placed {
                    break;
                }
            }
        }

        // Build contiguous primary layer ranges.
        let mut cursor = 0u32;
        let mut assignments: Vec<LayerAssignment> = Vec::with_capacity(nodes.len());
        let mut spare_layers: Vec<u32> = Vec::with_capacity(nodes.len());

        for i in 0..nodes.len() {
            let start = cursor;
            let end = (cursor + counts[i]).min(total_layers);
            cursor = end;
            let primary_bytes = (end - start) as u64 * per_layer_bytes;
            let spare = budgets[i].saturating_sub(primary_bytes) / per_layer_bytes;
            spare_layers.push(spare as u32);

            assignments.push(LayerAssignment {
                node_id: nodes[i].node_id.clone(),
                hostname: nodes[i].hostname.clone(),
                primary: LayerRange { start, end },
                standby: vec![],
                primary_bytes,
                standby_bytes: 0,
                usable_bytes: nodes[i].usable_memory_bytes,
            });
        }

        // Split-Standby Overlap Allocation (never place a peer's standby on itself).
        let mut covered_standby_layers = 0u32;
        if nodes.len() > 1 {
            let n = nodes.len();
            for owner_idx in 0..n {
                let mut rem_start = assignments[owner_idx].primary.start;
                let rem_end = assignments[owner_idx].primary.end;
                if rem_start >= rem_end {
                    continue;
                }

                // Prefer immediate downstream ring neighbor (owner_idx + 1) mod n first, then others.
                for step in 1..n {
                    if rem_start >= rem_end {
                        break;
                    }
                    let candidate = (owner_idx + step) % n;
                    let can_take = spare_layers[candidate].min(rem_end - rem_start);
                    if can_take > 0 {
                        let chunk = LayerRange {
                            start: rem_start,
                            end: rem_start + can_take,
                        };
                        assignments[candidate].standby.push(chunk);
                        assignments[candidate].standby_bytes += can_take as u64 * per_layer_bytes;
                        spare_layers[candidate] -= can_take;
                        rem_start += can_take;
                        covered_standby_layers += can_take;
                    }
                }
            }
        }

        let ratio = if total_layers == 0 {
            0.0
        } else {
            (covered_standby_layers as f64 / total_layers as f64).min(1.0)
        };

        let status = if ratio >= 0.999 {
            CoverageStatus::FullHotStandby
        } else if ratio > 0.0 {
            CoverageStatus::PartialStandby
        } else {
            CoverageStatus::ZeroRedundancy
        };

        Ok(ShardPlan {
            topology_epoch,
            model_id: model.id.clone(),
            total_layers,
            assignments,
            covered_standby_layers,
            standby_coverage_ratio: ratio,
            status,
            total_required_bytes: total_required,
            total_usable_bytes: total_usable,
            deficit_bytes: 0,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::catalog::verified_model_catalog;

    #[test]
    fn four_laptop_qwen32b_achieves_full_hot_standby() {
        let model = verified_model_catalog()
            .into_iter()
            .find(|m| m.id == "qwen2.5-32b")
            .unwrap();
        let gb = 1024 * 1024 * 1024u64;
        let nodes = vec![
            PlannerNodeInput {
                node_id: "aa".into(),
                hostname: "M2-Air".into(),
                usable_memory_bytes: 12 * gb,
                measured_bw_gbps: 95.0,
                is_entry: true,
            },
            PlannerNodeInput {
                node_id: "bb".into(),
                hostname: "Win-RTX4070".into(),
                usable_memory_bytes: 12 * gb,
                measured_bw_gbps: 280.0,
                is_entry: false,
            },
            PlannerNodeInput {
                node_id: "cc".into(),
                hostname: "M3-Pro".into(),
                usable_memory_bytes: 16 * gb,
                measured_bw_gbps: 145.0,
                is_entry: false,
            },
            PlannerNodeInput {
                node_id: "dd".into(),
                hostname: "Linux-ThinkPad".into(),
                usable_memory_bytes: 12 * gb,
                measured_bw_gbps: 140.0,
                is_entry: false,
            },
        ];

        let plan = MemoryWeightedOverlapStrategy::compute_plan(1, &model, nodes).unwrap();
        assert_eq!(plan.status, CoverageStatus::FullHotStandby);
        assert_eq!(plan.covered_standby_layers, model.total_layers);

        // Verify primary layers sum exactly to total_layers and no node holds its own standby.
        let sum: u32 = plan.assignments.iter().map(|a| a.primary.len()).sum();
        assert_eq!(sum, model.total_layers);
        for a in &plan.assignments {
            for sb in &a.standby {
                assert!(sb.end <= a.primary.start || sb.start >= a.primary.end);
            }
        }
    }
}
