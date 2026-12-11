// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { TAURI_CMD, TAURI_EVENT } from "../config/constants";
import type { BridgeStats, PlatformInfo, Preset, TelemetryData } from "../types/telemetry";

export const ipcService = {
  getConnectionStatus(): Promise<boolean> {
    return invoke<boolean>(TAURI_CMD.GET_CONNECTION_STATUS);
  },

  getPlatformInfo(): Promise<PlatformInfo> {
    return invoke<PlatformInfo>(TAURI_CMD.GET_PLATFORM_INFO);
  },

  setPreset(preset: Preset): Promise<void> {
    return invoke<void>(TAURI_CMD.SET_PRESET, { preset });
  },

  scanWifi(): Promise<void> {
    return invoke<void>(TAURI_CMD.SCAN_WIFI);
  },

  onTelemetry(handler: (data: TelemetryData) => void): Promise<UnlistenFn> {
    return listen<TelemetryData>(TAURI_EVENT.TELEMETRY, (event) => handler(event.payload));
  },

  onBridgeStats(handler: (stats: BridgeStats) => void): Promise<UnlistenFn> {
    return listen<BridgeStats>(TAURI_EVENT.BRIDGE_STATS, (event) => handler(event.payload));
  },

  onWifiList(handler: (ssids: string[]) => void): Promise<UnlistenFn> {
    return listen<string[]>(TAURI_EVENT.WIFI_LIST, (event) => handler(event.payload));
  },
};
