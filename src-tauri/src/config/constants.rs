// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

// Centralized IPC, event, and platform constants matching core/engine (common/include/config/engine_constants.h)

#[allow(dead_code)]
pub const LINUX_IPC_SOCKET_PATH: &str = "/tmp/optifi.sock";
#[allow(dead_code)]
pub const WINDOWS_IPC_PIPE_PATH: &str = r"\\.\pipe\OptiFiCommandPipe";

#[allow(dead_code)]
pub const LINUX_ADAPTER_NAME: &str = "optifi0";
#[allow(dead_code)]
pub const WINDOWS_ADAPTER_NAME: &str = "OptiFi";
pub const DEFAULT_STATIC_IP: &str = "10.137.137.1";
pub const DEFAULT_GATEWAY_IP: &str = "10.137.137.2";

// Outbound IPC commands (frontend -> core-engine)
pub const IPC_CMD_SET_PERFORMANCE: &str = "SET_PERFORMANCE";
pub const IPC_CMD_SET_BATTERY: &str = "SET_BATTERY";
pub const IPC_CMD_SET_BALANCED: &str = "SET_BALANCED";
pub const IPC_CMD_SCAN_WIFI: &str = "SCAN_WIFI";

// Preset identifiers (React UI <-> Tauri commands)
pub const PRESET_PERFORMANCE: &str = "PERFORMANCE";
pub const PRESET_BATTERY: &str = "BATTERY";
pub const PRESET_BALANCED: &str = "BALANCED";

// Inbound IPC message prefixes (core-engine -> frontend)
pub const IPC_PREFIX_TELEMETRY: &str = "TELEMETRY|";
pub const IPC_PREFIX_MSG: &str = "MSG|";
pub const IPC_PREFIX_BRIDGE_STATS: &str = "BRIDGE_STATS|";
pub const IPC_PREFIX_WIFI_LIST: &str = "WIFI_LIST|";

// Tauri event names
pub const EVENT_TELEMETRY: &str = "telemetry-event";
pub const EVENT_BRIDGE_STATS: &str = "bridge-stats-event";
pub const EVENT_WIFI_LIST: &str = "wifi-list-event";

// Worker timings
pub const IPC_READ_TIMEOUT_MS: u64 = 10;
pub const IPC_IDLE_YIELD_MS: u64 = 5;
pub const IPC_RECONNECT_DELAY_SECS: u64 = 5;

// Mock telemetry defaults
#[allow(dead_code)]
pub const MOCK_READ_DELAY_MS: u64 = 50;
#[allow(dead_code)]
pub const MOCK_DEFAULT_CREDITS: i64 = 31;
