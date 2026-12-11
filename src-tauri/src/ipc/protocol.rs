// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

use serde::{Deserialize, Serialize};

use crate::config::constants::{
    IPC_CMD_SET_BALANCED, IPC_CMD_SET_BATTERY, IPC_CMD_SET_PERFORMANCE, IPC_PREFIX_BRIDGE_STATS,
    IPC_PREFIX_MSG, IPC_PREFIX_TELEMETRY, IPC_PREFIX_WIFI_LIST, PRESET_BALANCED, PRESET_BATTERY,
    PRESET_PERFORMANCE,
};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct TelemetryData {
    pub bytes: u64,
    pub usec: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct BridgeStats {
    pub tx: u64,
    pub rx: u64,
    pub credits: i64,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum IpcEvent {
    Telemetry(TelemetryData),
    BridgeStats(BridgeStats),
    WifiList(Vec<String>),
}

pub fn preset_to_command(preset: &str) -> Result<&'static str, String> {
    match preset {
        PRESET_PERFORMANCE => Ok(IPC_CMD_SET_PERFORMANCE),
        PRESET_BATTERY => Ok(IPC_CMD_SET_BATTERY),
        PRESET_BALANCED => Ok(IPC_CMD_SET_BALANCED),
        _ => Err(format!("Invalid preset: {}", preset)),
    }
}

pub fn format_ipc_command(cmd: &str) -> String {
    if cmd.ends_with('\n') {
        cmd.to_string()
    } else {
        format!("{}\n", cmd)
    }
}

pub fn parse_ipc_line(line: &str) -> Option<IpcEvent> {
    let trimmed = line.trim();
    if trimmed.is_empty() {
        return None;
    }

    if trimmed.starts_with(IPC_PREFIX_TELEMETRY) {
        let parts: Vec<&str> = trimmed.split('|').collect();
        if parts.len() >= 3 {
            let bytes = parts[1].parse::<u64>().unwrap_or(0);
            let usec = parts[2].parse::<u64>().unwrap_or(0);
            return Some(IpcEvent::Telemetry(TelemetryData { bytes, usec }));
        }
        return None;
    }

    if let Some(payload) = trimmed.strip_prefix(IPC_PREFIX_MSG) {
        if payload.starts_with(IPC_PREFIX_BRIDGE_STATS) {
            let parts: Vec<&str> = payload.split('|').collect();
            if parts.len() >= 4 {
                let stats = BridgeStats {
                    tx: parts[1].parse::<u64>().unwrap_or(0),
                    rx: parts[2].parse::<u64>().unwrap_or(0),
                    credits: parts[3].parse::<i64>().unwrap_or(0),
                };
                return Some(IpcEvent::BridgeStats(stats));
            }
        } else if let Some(csv) = payload.strip_prefix(IPC_PREFIX_WIFI_LIST) {
            let ssids: Vec<String> = csv
                .split(',')
                .map(|s| s.trim().to_string())
                .filter(|s| !s.is_empty())
                .collect();
            return Some(IpcEvent::WifiList(ssids));
        }
    }

    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_telemetry_line() {
        let evt = parse_ipc_line("TELEMETRY|128|50");
        assert_eq!(
            evt,
            Some(IpcEvent::Telemetry(TelemetryData {
                bytes: 128,
                usec: 50
            }))
        );
    }

    #[test]
    fn parses_bridge_stats_line() {
        let evt = parse_ipc_line("MSG|BRIDGE_STATS|10|20|32");
        assert_eq!(
            evt,
            Some(IpcEvent::BridgeStats(BridgeStats {
                tx: 10,
                rx: 20,
                credits: 32
            }))
        );
    }

    #[test]
    fn parses_wifi_list_line() {
        let evt = parse_ipc_line("MSG|WIFI_LIST|HomeNet, Office5G");
        assert_eq!(
            evt,
            Some(IpcEvent::WifiList(vec![
                "HomeNet".to_string(),
                "Office5G".to_string()
            ]))
        );
    }

    #[test]
    fn maps_presets_to_commands() {
        assert_eq!(preset_to_command("PERFORMANCE"), Ok("SET_PERFORMANCE"));
        assert_eq!(preset_to_command("BATTERY"), Ok("SET_BATTERY"));
        assert_eq!(preset_to_command("BALANCED"), Ok("SET_BALANCED"));
        assert!(preset_to_command("UNKNOWN").is_err());
    }
}
