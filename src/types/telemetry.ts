// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

export interface TelemetryData {
  bytes: number;
  usec: number;
}

export interface BridgeStats {
  tx: number;
  rx: number;
  credits: number;
}

export type Preset = "PERFORMANCE" | "BALANCED" | "BATTERY";

export interface PlatformInfo {
  os: string;
  adapterName: string;
  staticIp: string;
  gatewayIp: string;
}

export interface LatencySample {
  val: number;
}

export interface UiStats {
  latency: number;
  pps: number;
}

export interface ToastEntry {
  id: number;
  message: string;
  type: "info" | "success" | "warning";
}

export interface SparklineSeries {
  tx: number[];
  rx: number[];
  latency: number[];
  pps: number[];
}
