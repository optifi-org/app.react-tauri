// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import type { BridgeStats, PlatformInfo, Preset } from "../types/telemetry";

export const SERIES_TITLE: string =
  import.meta.env.VITE_OPTIFI_SERIES_TITLE || "OptiFi Core";

export const TAURI_CMD = {
  GET_CONNECTION_STATUS: "get_connection_status",
  GET_PLATFORM_INFO: "get_platform_info",
  SET_PRESET: "set_preset",
  SCAN_WIFI: "scan_wifi",
} as const;

export const TAURI_EVENT = {
  TELEMETRY: "telemetry-event",
  BRIDGE_STATS: "bridge-stats-event",
  WIFI_LIST: "wifi-list-event",
} as const;

export const POLL_INTERVAL_MS = {
  CONNECTION_CHECK: 2000,
  UI_SYNC_20HZ: 50,
} as const;

export const TOAST_DISMISS_MS = 1000;

export const HISTORY_LIMITS = {
  LATENCY_SAMPLES: 100,
  PPS_BUCKETS: 20,
  SPARKLINE_POINTS: 20,
  LOG_ENTRIES: 50,
} as const;

export const MAX_USB_CREDITS = 32;

export const DEFAULT_PRESET: Preset = "BALANCED";

export const DEFAULT_BRIDGE_STATS: BridgeStats = {
  tx: 0,
  rx: 0,
  credits: 0,
};

export const DEFAULT_PLATFORM_INFO: PlatformInfo = {
  os: "linux",
  adapterName: "optifi0",
  staticIp: "10.137.137.1",
  gatewayIp: "10.137.137.2",
};

export const PRESET_DEFINITIONS: ReadonlyArray<{
  id: Preset;
  label: string;
  description: string;
  shortcut: string;
}> = [
  { id: "PERFORMANCE", label: "PERFORMANCE", description: "Zero lag / High Power", shortcut: "1" },
  { id: "BALANCED", label: "BALANCED", description: "Standard mode", shortcut: "2" },
  { id: "BATTERY", label: "BATTERY", description: "Power Efficient", shortcut: "3" },
];

export const SHORTCUT_KEY_TO_PRESET: Record<string, Preset> = {
  "1": "PERFORMANCE",
  "2": "BALANCED",
  "3": "BATTERY",
};
