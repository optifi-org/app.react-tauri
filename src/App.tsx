// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { Cpu, Route, ShieldCheck } from "lucide-react";
import "./App.css";
import { HeaderBar } from "./components/header_bar";
import { LatencyChart } from "./components/latency_chart";
import { SidebarControls } from "./components/sidebar_controls";
import { StatTile } from "./components/stat_tile";
import { StatusPanel } from "./components/status_panel";
import { MAX_USB_CREDITS } from "./config/constants";
import { useOptifiTelemetry } from "./hooks/use_optifi_telemetry";

export function App() {
  const {
    telemetry,
    isConnected,
    logs,
    currentPreset,
    stats,
    bridgeStats,
    platformInfo,
    changePreset,
  } = useOptifiTelemetry();

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white font-mono p-6 select-none flex flex-col overflow-hidden">
      <HeaderBar
        isConnected={isConnected}
        bridgeStats={bridgeStats}
        platformInfo={platformInfo}
      />

      <div className="grid grid-cols-4 gap-6 flex-1 min-h-0">
        <div className="col-span-3 flex flex-col gap-6 min-h-0">
          <div className="grid grid-cols-4 gap-4">
            <StatTile
              label="HOST TO ESP"
              value={bridgeStats.tx}
              unit="TX"
              color="text-cyan-400"
            />
            <StatTile
              label="ESP TO HOST"
              value={bridgeStats.rx}
              unit="RX"
              color="text-emerald-400"
            />
            <StatTile
              label="USB CREDITS"
              value={bridgeStats.credits}
              unit={`/${MAX_USB_CREDITS}`}
              color={bridgeStats.credits > 0 ? "text-emerald-400" : "text-red-400"}
            />
            <StatTile
              label="LATENCY"
              value={stats.latency}
              unit="μs"
              color="text-violet-300"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <StatusPanel
              icon={<Route size={18} />}
              label="Internal Path"
              value={`${platformInfo.staticIp} -> ${platformInfo.gatewayIp}`}
              active={isConnected}
            />
            <StatusPanel
              icon={<ShieldCheck size={18} />}
              label="NAT State"
              value={
                bridgeStats.rx > 0 ? "MASQUERADE ACTIVE" : "WAITING FOR TRAFFIC"
              }
              active={bridgeStats.rx > 0}
            />
            <StatusPanel
              icon={<Cpu size={18} />}
              label="Packet Freq"
              value={`${stats.pps} PPS`}
              active={stats.pps > 0}
            />
          </div>

          <LatencyChart samples={telemetry} />
        </div>

        <SidebarControls
          currentPreset={currentPreset}
          onChangePreset={changePreset}
          logs={logs}
          platformInfo={platformInfo}
        />
      </div>
    </div>
  );
}

export default App;
