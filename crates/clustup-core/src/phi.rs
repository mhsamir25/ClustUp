use std::collections::VecDeque;
use std::time::Instant;

use crate::types::PeerHealthState;

/// Calibrated Akka-style Phi Accrual Failure Detector for consumer Wi-Fi
///
/// Calibrated defaults:
/// - 250ms heartbeat interval
/// - `acceptable_heartbeat_pause_ms = 300.0` (absorbs 1 dropped Wi-Fi beacon)
/// - `min_std_dev_ms = 140.0` (~460ms Suspect -> Dead grace window)
/// - `Suspect >= 2.0` (~876ms steady LAN), `Dead >= 8.0` (~1336ms steady LAN)
#[derive(Debug, Clone)]
pub struct PhiAccrualDetector {
    window: VecDeque<f64>,
    max_window: usize,
    last_heartbeat: Option<Instant>,
    acceptable_heartbeat_pause_ms: f64,
    min_std_dev_ms: f64,
}

impl Default for PhiAccrualDetector {
    fn default() -> Self {
        Self::new()
    }
}

impl PhiAccrualDetector {
    pub const SUSPECT_THRESHOLD: f64 = 2.0;
    pub const DEAD_THRESHOLD: f64 = 8.0;

    pub fn new() -> Self {
        Self {
            window: VecDeque::with_capacity(64),
            max_window: 64,
            last_heartbeat: None,
            acceptable_heartbeat_pause_ms: 300.0,
            min_std_dev_ms: 140.0,
        }
    }

    pub fn record_heartbeat(&mut self, now: Instant) {
        if let Some(prev) = self.last_heartbeat {
            let dt_ms = now.saturating_duration_since(prev).as_secs_f64() * 1000.0;
            if self.window.len() == self.max_window {
                self.window.pop_front();
            }
            self.window.push_back(dt_ms);
        }
        self.last_heartbeat = Some(now);
    }

    pub fn last_heartbeat(&self) -> Option<Instant> {
        self.last_heartbeat
    }

    /// Computes phi(now) = -log10(0.5 * erfc((elapsed - (mean + pause)) / (sigma * sqrt(2)))).
    pub fn phi(&self, now: Instant) -> f64 {
        let Some(last) = self.last_heartbeat else {
            return 0.0;
        };
        let elapsed_ms = now.saturating_duration_since(last).as_secs_f64() * 1000.0;
        let (mean, std_dev) = if self.window.len() < 4 {
            (250.0, self.min_std_dev_ms)
        } else {
            let n = self.window.len() as f64;
            let m = self.window.iter().sum::<f64>() / n;
            let var = self.window.iter().map(|x| (x - m).powi(2)).sum::<f64>() / n;
            (m, var.sqrt().max(self.min_std_dev_ms))
        };

        let mean_with_pause = mean + self.acceptable_heartbeat_pause_ms;
        let z = (elapsed_ms - mean_with_pause) / (std_dev * std::f64::consts::SQRT_2);
        let p_later = 0.5 * libm::erfc(z);
        if p_later <= 1e-15 {
            15.0
        } else {
            (-p_later.log10()).max(0.0)
        }
    }

    pub fn health_state(&self, now: Instant) -> PeerHealthState {
        let phi = self.phi(now);
        if phi >= Self::DEAD_THRESHOLD {
            PeerHealthState::Dead
        } else if phi >= Self::SUSPECT_THRESHOLD {
            PeerHealthState::Suspect
        } else {
            PeerHealthState::Alive
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::Duration;

    #[test]
    fn phi_transitions_alive_suspect_dead() {
        let mut detector = PhiAccrualDetector::new();
        let t0 = Instant::now();
        for i in 0..16 {
            detector.record_heartbeat(t0 + Duration::from_millis(i * 250));
        }
        let last = t0 + Duration::from_millis(15 * 250);

        // 250ms normal interval -> Alive
        assert_eq!(
            detector.health_state(last + Duration::from_millis(250)),
            PeerHealthState::Alive
        );
        // 600ms transient Wi-Fi stall -> still Alive (no false positive!)
        assert_eq!(
            detector.health_state(last + Duration::from_millis(600)),
            PeerHealthState::Alive
        );
        // 950ms -> Suspect
        assert_eq!(
            detector.health_state(last + Duration::from_millis(950)),
            PeerHealthState::Suspect
        );
        // 1500ms -> Dead
        assert_eq!(
            detector.health_state(last + Duration::from_millis(1500)),
            PeerHealthState::Dead
        );
    }
}
