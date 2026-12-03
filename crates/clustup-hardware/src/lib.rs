use clustup_core::{AcceleratorKind, HardwareProfile};
use sysinfo::System;

/// Probe the current device's real RAM, CPU, OS, and accelerator tier
/// across macOS (Apple Silicon Metal `recommended_max_working_set_size`),
/// Windows, and Linux.
pub fn probe_hardware(node_id_hex: &str, ram_cap_percent: u8) -> HardwareProfile {
    let mut sys = System::new_all();
    sys.refresh_memory();
    sys.refresh_cpu_all();

    let total_ram_bytes = sys.total_memory();
    let sys_available = sys.available_memory();
    let hostname = System::host_name().unwrap_or_else(|| "clustup-peer".to_string());
    let cpu_brand = sys
        .cpus()
        .first()
        .map(|c| c.brand().trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "Unknown CPU".to_string());
    let cpu_cores = sys.cpus().len().max(1);

    let os = std::env::consts::OS.to_string();
    let arch = std::env::consts::ARCH.to_string();

    let (accelerator, estimated_bw_gbps) = detect_accelerator(&os, &arch, &cpu_brand);

    let (available_ram_bytes, usable_memory_bytes) =
        compute_usable_memory(total_ram_bytes, sys_available, ram_cap_percent);

    let short_id = node_id_hex.chars().take(8).collect();

    HardwareProfile {
        node_id: node_id_hex.to_string(),
        short_id,
        hostname,
        os,
        arch,
        cpu_brand,
        cpu_cores,
        accelerator,
        total_ram_bytes,
        available_ram_bytes,
        usable_memory_bytes,
        measured_bw_gbps: estimated_bw_gbps,
        on_battery: false,
    }
}

/// Lightweight live refresh of total, available, and usable RAM without rescanning processes/CPUs.
pub fn refresh_memory_profile(profile: &mut HardwareProfile, ram_cap_percent: u8) {
    let mut sys = System::new();
    sys.refresh_memory();

    let total_ram_bytes = sys.total_memory();
    if total_ram_bytes > 0 {
        profile.total_ram_bytes = total_ram_bytes;
    }
    let sys_available = sys.available_memory();
    let (available_ram_bytes, usable_memory_bytes) =
        compute_usable_memory(profile.total_ram_bytes, sys_available, ram_cap_percent);

    profile.available_ram_bytes = available_ram_bytes;
    profile.usable_memory_bytes = usable_memory_bytes;
}

fn compute_usable_memory(
    total_ram_bytes: u64,
    sys_available: u64,
    ram_cap_percent: u8,
) -> (u64, u64) {
    let cap_ratio = (ram_cap_percent.clamp(20, 85) as f64) / 100.0;
    let user_capped = (total_ram_bytes as f64 * cap_ratio) as u64;

    // On macOS Apple Silicon, `sysinfo::available_memory()` excludes purgeable/file-backed
    // unified memory, severely underreporting usable LLM memory. Query Metal's official
    // `recommended_max_working_set_size()` instead
    let (available_ram_bytes, safety_ceiling) =
        platform_memory_ceiling(total_ram_bytes, sys_available);
    let usable_memory_bytes = user_capped.min(safety_ceiling).max(1024 * 1024 * 1024);
    (available_ram_bytes, usable_memory_bytes)
}

#[cfg(target_os = "macos")]
fn platform_memory_ceiling(total_ram_bytes: u64, sys_available: u64) -> (u64, u64) {
    if let Some(dev) = metal::Device::system_default() {
        let working_set = dev.recommended_max_working_set_size();
        if working_set > 0 {
            // Keep 10% Metal compositor headroom while allowing up to 90% of Metal working set.
            let metal_safe = (working_set as f64 * 0.90) as u64;
            return (working_set.max(sys_available), metal_safe);
        }
    }
    let fallback = (total_ram_bytes as f64 * 0.67) as u64;
    (sys_available.max(fallback), fallback)
}

#[cfg(not(target_os = "macos"))]
fn platform_memory_ceiling(total_ram_bytes: u64, sys_available: u64) -> (u64, u64) {
    // On Windows/Linux, respect 80% of real available RAM (with a small floor only if sysinfo returns 0).
    let avail = if sys_available > 0 {
        sys_available
    } else {
        total_ram_bytes / 2
    };
    let safe = (avail as f64 * 0.80) as u64;
    (avail, safe)
}

fn detect_accelerator(os: &str, arch: &str, cpu_brand: &str) -> (AcceleratorKind, f32) {
    if os == "macos" && arch == "aarch64" {
        let lower = cpu_brand.to_lowercase();
        let bw = if lower.contains("ultra") {
            600.0
        } else if lower.contains("max") {
            400.0
        } else if lower.contains("pro") {
            200.0
        } else if lower.contains("m5") {
            153.0
        } else if lower.contains("m4") {
            120.0
        } else {
            100.0
        };
        return (
            AcceleratorKind::Metal {
                device_name: cpu_brand.to_string(),
            },
            bw,
        );
    }

    let simd = if arch == "x86_64" {
        "AVX2".to_string()
    } else if arch == "aarch64" {
        "NEON".to_string()
    } else {
        arch.to_uppercase()
    };
    (AcceleratorKind::Cpu { simd }, 42.0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn probes_reasonable_usable_memory() {
        let profile = probe_hardware("a1b2c3d4e5f60708", 65);
        assert!(profile.total_ram_bytes > 0);
        assert!(profile.usable_memory_bytes >= 1024 * 1024 * 1024);
        println!(
            "Detected {} ({} {}) — Total: {:.1} GB, Available/Metal Working Set: {:.1} GB, Usable @65%: {:.1} GB, BW: {:.0} GB/s",
            profile.cpu_brand,
            profile.os,
            profile.arch,
            profile.total_ram_bytes as f64 / (1024.0 * 1024.0 * 1024.0),
            profile.available_ram_bytes as f64 / (1024.0 * 1024.0 * 1024.0),
            profile.usable_memory_bytes as f64 / (1024.0 * 1024.0 * 1024.0),
            profile.measured_bw_gbps,
        );
    }
}
