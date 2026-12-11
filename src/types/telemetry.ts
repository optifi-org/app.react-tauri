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
