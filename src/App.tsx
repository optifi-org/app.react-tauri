// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cpu, Route, ShieldCheck } from "lucide-react";
import "./App.css";
import { ConnectionScreen } from "./components/connection_screen";
import { HeaderBar } from "./components/header_bar";
import { LatencyChart } from "./components/latency_chart";
import { SidebarControls } from "./components/sidebar_controls";
import { StatTile } from "./components/stat_tile";
import { StatusPanel } from "./components/status_panel";
import { ToastItem } from "./components/toast_item";
import { MAX_USB_CREDITS, SHORTCUT_KEY_TO_PRESET } from "./config/constants";
import { useOptifiTelemetry } from "./hooks/use_optifi_telemetry";

export function App() {
  const {
    telemetry,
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
    dismissToast,
  } = useOptifiTelemetry();

  const [showEventLog, setShowEventLog] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      const preset = SHORTCUT_KEY_TO_PRESET[event.key];
      if (preset) {
        changePreset(preset);
      }
      if (event.key === "l" || event.key === "L") {
        setShowEventLog((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [changePreset]);

  return (
    <div className="min-h-screen bg-cyber-950 text-white font-sans select-none flex flex-col overflow-hidden relative">
      <div className="grid-bg fixed inset-0 pointer-events-none" />
      <div className="dot-pattern fixed inset-0 pointer-events-none" />
      <div className="scanline fixed inset-0 pointer-events-none" />

      <AnimatePresence>{!isConnected && <ConnectionScreen />}</AnimatePresence>

      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 items-end">
        <AnimatePresence>
          {toasts.map((toast) => (
            <ToastItem
              key={toast.id}
              toast={toast}
              onDismiss={() => dismissToast(toast.id)}
            />
          ))}
        </AnimatePresence>
      </div>

      <HeaderBar
        isConnected={isConnected}
        connectedAt={connectedAt}
        bridgeStats={bridgeStats}
        platformInfo={platformInfo}
      />

      <div className="relative z-10 grid grid-cols-4 gap-6 flex-1 min-h-0 px-6 pb-6">
        <motion.div
          className="col-span-3 flex flex-col gap-6 min-h-0"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.05 } } }}
        >
          <div className="grid grid-cols-4 gap-4">
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
              <StatTile
                label="HOST TO ESP"
                value={bridgeStats.tx}
                unit="TX"
                color="text-cyan-400"
                sparkData={sparklines.tx}
                sparkColor="#22d3ee"
                glowClass="neon-glow"
              />
            </motion.div>
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
              <StatTile
                label="ESP TO HOST"
                value={bridgeStats.rx}
                unit="RX"
                color="text-emerald-400"
                sparkData={sparklines.rx}
                sparkColor="#34d399"
                glowClass="emerald-glow"
              />
            </motion.div>
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
              <StatTile
                label="USB CREDITS"
                value={bridgeStats.credits}
                unit={`/${MAX_USB_CREDITS}`}
                color={bridgeStats.credits > 0 ? "text-emerald-400" : "text-red-400"}
              />
            </motion.div>
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
              <StatTile
                label="LATENCY"
                value={stats.latency}
                unit="μs"
                color="text-violet-300"
                sparkData={sparklines.latency}
                sparkColor="#a78bfa"
                glowClass="violet-glow"
              />
            </motion.div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
              <StatusPanel
                icon={<Route size={18} />}
                label="Internal Path"
                value={`${platformInfo.staticIp} -> ${platformInfo.gatewayIp}`}
                active={isConnected}
              />
            </motion.div>
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
              <StatusPanel
                icon={<ShieldCheck size={18} />}
                label="NAT State"
                value={
                  bridgeStats.rx > 0 ? "MASQUERADE ACTIVE" : "WAITING FOR TRAFFIC"
                }
                active={bridgeStats.rx > 0}
              />
            </motion.div>
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
              <StatusPanel
                icon={<Cpu size={18} />}
                label="Packet Freq"
                value={`${stats.pps} PPS`}
                active={stats.pps > 0}
              />
            </motion.div>
          </div>

          <LatencyChart samples={telemetry} />
        </motion.div>

        <SidebarControls
          currentPreset={currentPreset}
          onChangePreset={changePreset}
          usbCredits={bridgeStats.credits}
          logs={logs}
          showEventLog={showEventLog}
          onToggleEventLog={() => setShowEventLog((prev) => !prev)}
          platformInfo={platformInfo}
        />
      </div>
    </div>
  );
}

export default App;
