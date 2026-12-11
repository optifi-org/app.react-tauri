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
  SparklineSeries,
  ToastEntry,
  UiStats,
} from "../types/telemetry";

interface TelemetryBuffer {
  totalLatency: number;
  totalBytes: number;
  count: number;
}

function appendBounded(series: number[], value: number, limit: number): number[] {
  const next = [...series, value];
  return next.length > limit ? next.slice(next.length - limit) : next;
}

export function useOptifiTelemetry() {
  const [telemetry, setTelemetry] = useState<LatencySample[]>([]);
  const [wifiList, setWifiList] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [connectedAt, setConnectedAt] = useState<number | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const [currentPreset, setCurrentPreset] = useState<Preset>(DEFAULT_PRESET);
  const [stats, setStats] = useState<UiStats>({ latency: 0, pps: 0 });
  const [bridgeStats, setBridgeStats] = useState<BridgeStats>(DEFAULT_BRIDGE_STATS);
  const [platformInfo, setPlatformInfo] = useState<PlatformInfo>(DEFAULT_PLATFORM_INFO);
  const [sparklines, setSparklines] = useState<SparklineSeries>({
    tx: [],
    rx: [],
    latency: [],
    pps: [],
  });

  const bufferRef = useRef<TelemetryBuffer>({ totalLatency: 0, totalBytes: 0, count: 0 });
  const ppsHistoryRef = useRef<number[]>(Array(HISTORY_LIMITS.PPS_BUCKETS).fill(0));
  const lastConnectedRef = useRef<boolean>(false);
  const bridgeStatsRef = useRef<BridgeStats>(DEFAULT_BRIDGE_STATS);
  const nextToastIdRef = useRef(0);

  const addToast = useCallback((message: string, type: ToastEntry["type"] = "info") => {
    const id = nextToastIdRef.current++;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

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
          setConnectedAt(status ? Date.now() : null);
          addLog(status ? "SYSTEM: IPC Link Established" : "SYSTEM: IPC Link Lost");
          addToast(
            status ? "Engine connected" : "Engine disconnected",
            status ? "success" : "warning",
          );
        }
      } catch {
        if (lastConnectedRef.current) {
          lastConnectedRef.current = false;
          setIsConnected(false);
          setConnectedAt(null);
          addLog("SYSTEM: IPC Link Lost");
          addToast("Engine disconnected", "warning");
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
          addToast(`Found ${ssids.length} networks`, "success");
        });
        const u3 = await ipcService.onBridgeStats((nextStats) => {
          bridgeStatsRef.current = nextStats;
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

      const latestBridge = bridgeStatsRef.current;
      setSparklines((prev) => ({
        tx: appendBounded(prev.tx, latestBridge.tx, HISTORY_LIMITS.SPARKLINE_POINTS),
        rx: appendBounded(prev.rx, latestBridge.rx, HISTORY_LIMITS.SPARKLINE_POINTS),
        latency: appendBounded(prev.latency, avgLat, HISTORY_LIMITS.SPARKLINE_POINTS),
        pps: appendBounded(prev.pps, rollingPps, HISTORY_LIMITS.SPARKLINE_POINTS),
      }));

      bufferRef.current = { totalLatency: 0, totalBytes: 0, count: 0 };
    }, POLL_INTERVAL_MS.UI_SYNC_20HZ);

    return () => {
      active = false;
      clearInterval(connInterval);
      clearInterval(uiInterval);
      unlisteners.forEach((fn) => fn());
    };
  }, [addLog, addToast]);

  const changePreset = useCallback(
    async (preset: Preset) => {
      try {
        await ipcService.setPreset(preset);
        setCurrentPreset(preset);
        addLog(`PRESET: Changed to ${preset}`);
        addToast(`Preset: ${preset}`, "success");
      } catch {
        addLog("ERROR: Failed to set preset");
      }
    },
    [addLog, addToast],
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
    connectedAt,
    logs,
    toasts,
    currentPreset,
    stats,
    bridgeStats,
    platformInfo,
    sparklines,
    changePreset,
    triggerScan,
    dismissToast,
  };
}
