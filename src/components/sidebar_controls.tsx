// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, Battery, Radio, Zap } from "lucide-react";
import { PRESET_DEFINITIONS } from "../config/constants";
import type { PlatformInfo, Preset } from "../types/telemetry";
import { PresetCard } from "./preset_card";

interface SidebarControlsProps {
  currentPreset: Preset;
  onChangePreset: (preset: Preset) => void;
  logs: string[];
  platformInfo: PlatformInfo;
}

const PRESET_ICONS: Record<Preset, ReactNode> = {
  PERFORMANCE: <Zap size={16} />,
  BALANCED: <Activity size={16} />,
  BATTERY: <Battery size={16} />,
};

export function SidebarControls({
  currentPreset,
  onChangePreset,
  logs,
  platformInfo,
}: SidebarControlsProps) {
  return (
    <div className="col-span-1 flex flex-col gap-4 min-h-0">
      <h2 className="text-[10px] font-black opacity-30 uppercase tracking-[0.2em] mb-2">
        Driver Presets
      </h2>

      {PRESET_DEFINITIONS.map((item) => (
        <PresetCard
          key={item.id}
          active={currentPreset === item.id}
          onClick={() => onChangePreset(item.id)}
          icon={PRESET_ICONS[item.id]}
          label={item.label}
          description={item.description}
        />
      ))}

      <div className="mt-2 flex flex-col gap-2">
        <h2 className="text-[10px] font-black opacity-30 uppercase tracking-[0.2em]">
          System Status
        </h2>
        <div className="bg-black/40 border border-white/5 rounded-lg p-3 flex items-center overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={logs[0] || "waiting"}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className="font-mono text-[10px] flex items-center gap-3 w-full"
            >
              {logs.length === 0 ? (
                <span className="opacity-30 italic">Waiting for events...</span>
              ) : (
                <>
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                  <span
                    className={`truncate ${
                      logs[0].includes("ERROR")
                        ? "text-red-400"
                        : logs[0].includes("SYSTEM")
                          ? "text-cyan-400"
                          : "text-white/80"
                    }`}
                  >
                    {logs[0]}
                  </span>
                  <span className="ml-auto opacity-20 text-[8px] shrink-0">
                    {new Date().toLocaleTimeString()}
                  </span>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <motion.div className="mt-auto p-4 bg-gradient-to-br from-white/[0.05] to-white/[0.01] border border-white/10 rounded-lg shadow-lg">
        <div className="flex items-center gap-2 mb-2 text-cyan-400">
          <Radio size={14} className="animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
            Live Path
          </span>
        </div>
        <p className="text-[9px] text-white/50 leading-relaxed font-mono">
          TCP/UDP/ICMP traffic flowing through {platformInfo.adapterName} &rarr; USB
          &rarr; ESP32 NAT &rarr; Internet.
        </p>
      </motion.div>
    </div>
  );
}
