// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { useCallback, useEffect, useRef, useState } from "react";
import type { UnlistenFn } from "@tauri-apps/api/event";
import {
  DEFAULT_BRIDGE_STATS,
  DEFAULT_PLATFORM_INFO,
  DEFAULT_PRESET,
  HISTORY_LIMITS,
  POLL_INTERVAL_MS,
} from "../config/constants";
import { ipcService } from "../services/ipc_service";
import type {
  BridgeStats,
  LatencySample,
  PlatformInfo,
  Preset,
  UiStats,
} from "../types/telemetry";

interface TelemetryBuffer {
  totalLatency: number;
  totalBytes: number;
  count: number;
}

export function useOptifiTelemetry() {
  const [telemetry, setTelemetry] = useState<LatencySample[]>([]);
  const [wifiList, setWifiList] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [currentPreset, setCurrentPreset] = useState<Preset>(DEFAULT_PRESET);
  const [stats, setStats] = useState<UiStats>({ latency: 0, pps: 0 });
  const [bridgeStats, setBridgeStats] = useState<BridgeStats>(DEFAULT_BRIDGE_STATS);
  const [platformInfo, setPlatformInfo] = useState<PlatformInfo>(DEFAULT_PLATFORM_INFO);

  const bufferRef = useRef<TelemetryBuffer>({ totalLatency: 0, totalBytes: 0, count: 0 });
  const ppsHistoryRef = useRef<number[]>(Array(HISTORY_LIMITS.PPS_BUCKETS).fill(0));
  const lastConnectedRef = useRef<boolean>(false);

  const addLog = useCallback((msg: string) => {
    setLogs((prev) => [msg, ...prev].slice(0, HISTORY_LIMITS.LOG_ENTRIES));
  }, []);

  useEffect(() => {
    ipcService
      .getPlatformInfo()
      .then((info) => setPlatformInfo(info))
      .catch(() => {
        /* Fallback to DEFAULT_PLATFORM_INFO outside Tauri runtime */
      });

    const connInterval = setInterval(async () => {
      try {
        const status = await ipcService.getConnectionStatus();
        if (status !== lastConnectedRef.current) {
          lastConnectedRef.current = status;
          setIsConnected(status);
          addLog(status ? "SYSTEM: IPC Link Established" : "SYSTEM: IPC Link Lost");
        }
      } catch {
        if (lastConnectedRef.current) {
          lastConnectedRef.current = false;
          setIsConnected(false);
          addLog("SYSTEM: IPC Link Lost");
        }
      }
    }, POLL_INTERVAL_MS.CONNECTION_CHECK);

    let active = true;
    const unlisteners: UnlistenFn[] = [];

    const setupListeners = async () => {
      try {
        const u1 = await ipcService.onTelemetry((payload) => {
          bufferRef.current.totalLatency += payload.usec;
          bufferRef.current.totalBytes += payload.bytes;
          bufferRef.current.count += 1;
        });
        const u2 = await ipcService.onWifiList((ssids) => {
          setWifiList(ssids);
          setIsScanning(false);
          addLog(`WIFI: Scan complete, found ${ssids.length} networks`);
        });
        const u3 = await ipcService.onBridgeStats((nextStats) => {
          setBridgeStats(nextStats);
        });

        if (!active) {
          u1();
          u2();
          u3();
          return;
        }
        unlisteners.push(u1, u2, u3);
      } catch {
        addLog("ERROR: Failed to setup Tauri events");
      }
    };
    setupListeners();

    const uiInterval = setInterval(() => {
      const { totalLatency, count } = bufferRef.current;
      const avgLat = count > 0 ? Math.round(totalLatency / count) : 0;

      ppsHistoryRef.current.push(count);
      if (ppsHistoryRef.current.length > HISTORY_LIMITS.PPS_BUCKETS) {
        ppsHistoryRef.current.shift();
      }
      const rollingPps = ppsHistoryRef.current.reduce((a, b) => a + b, 0);

      setStats({ latency: avgLat, pps: rollingPps });
      setTelemetry((prev) =>
        [
          ...prev,
          { val: avgLat === 0 && prev.length > 0 ? prev[prev.length - 1].val : avgLat },
        ].slice(-HISTORY_LIMITS.LATENCY_SAMPLES),
      );

      bufferRef.current = { totalLatency: 0, totalBytes: 0, count: 0 };
    }, POLL_INTERVAL_MS.UI_SYNC_20HZ);

    return () => {
      active = false;
      clearInterval(connInterval);
      clearInterval(uiInterval);
      unlisteners.forEach((fn) => fn());
    };
  }, [addLog]);

  const changePreset = useCallback(
    async (preset: Preset) => {
      try {
        await ipcService.setPreset(preset);
        setCurrentPreset(preset);
        addLog(`PRESET: Changed to ${preset}`);
      } catch {
        addLog("ERROR: Failed to set preset");
      }
    },
    [addLog],
  );

  const triggerScan = useCallback(async () => {
    setIsScanning(true);
    setWifiList([]);
    try {
      await ipcService.scanWifi();
      addLog("WIFI: Requesting airspace scan...");
    } catch {
      setIsScanning(false);
      addLog("ERROR: WiFi scan failed");
    }
  }, [addLog]);

  return {
    telemetry,
    wifiList,
    isScanning,
    isConnected,
    logs,
    currentPreset,
    stats,
    bridgeStats,
    platformInfo,
    changePreset,
    triggerScan,
  };
}
