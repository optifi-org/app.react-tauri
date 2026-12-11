// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, Battery, ChevronDown, ChevronUp, Radio, Zap } from "lucide-react";
import { PRESET_DEFINITIONS } from "../config/constants";
import type { PlatformInfo, Preset } from "../types/telemetry";
import { ArcGauge } from "./arc_gauge";
import { PresetCard } from "./preset_card";

interface SidebarControlsProps {
  currentPreset: Preset;
  onChangePreset: (preset: Preset) => void;
  usbCredits: number;
  logs: string[];
  showEventLog: boolean;
  onToggleEventLog: () => void;
  platformInfo: PlatformInfo;
}

const PRESET_ICONS: Record<Preset, ReactNode> = {
  PERFORMANCE: <Zap size={16} />,
  BALANCED: <Activity size={16} />,
  BATTERY: <Battery size={16} />,
};

function logTone(entry: string): string {
  if (entry.includes("ERROR")) return "text-red-400";
  if (entry.includes("SYSTEM")) return "text-cyan-400";
  if (entry.includes("PRESET")) return "text-violet-400";
  if (entry.includes("WIFI")) return "text-emerald-400";
  return "text-white/50";
}

export function SidebarControls({
  currentPreset,
  onChangePreset,
  usbCredits,
  logs,
  showEventLog,
  onToggleEventLog,
  platformInfo,
}: SidebarControlsProps) {
  return (
    <motion.div
      className="col-span-1 flex flex-col gap-4 min-h-0"
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } } }}
    >
      <motion.h2
        variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
        className="text-[10px] font-black opacity-30 uppercase tracking-[0.2em] mb-2"
      >
        Driver Presets
      </motion.h2>

      {PRESET_DEFINITIONS.map((item) => (
        <motion.div
          key={item.id}
          variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
        >
          <PresetCard
            active={currentPreset === item.id}
            onClick={() => onChangePreset(item.id)}
            icon={PRESET_ICONS[item.id]}
            label={item.label}
            description={item.description}
            shortcut={item.shortcut}
          />
        </motion.div>
      ))}

      <motion.div
        variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
        className="bg-white/[0.02] border border-white/10 rounded-lg p-4 flex flex-col items-center"
      >
        <div className="text-[10px] font-bold opacity-40 mb-2 tracking-widest uppercase">
          USB Credits
        </div>
        <ArcGauge value={usbCredits} />
      </motion.div>

      <motion.div
        variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
        className="mt-2 flex flex-col gap-2"
      >
        <button
          onClick={onToggleEventLog}
          className="flex items-center gap-2 group cursor-pointer"
        >
          <h2 className="text-[10px] font-black opacity-30 uppercase tracking-[0.2em] group-hover:opacity-60 transition-opacity">
            Event Log
          </h2>
          <span className="text-[8px] text-white/20 ml-auto font-mono border border-white/10 rounded px-1 py-0.5">
            L
          </span>
          {showEventLog ? (
            <ChevronDown size={10} className="text-white/30" />
          ) : (
            <ChevronUp size={10} className="text-white/30" />
          )}
        </button>

        <AnimatePresence>
          {showEventLog && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="bg-black/40 border border-white/5 rounded-lg p-2 max-h-[180px] overflow-y-auto custom-scrollbar">
                {logs.length === 0 ? (
                  <span className="text-[10px] opacity-30 italic p-2">
                    No events yet
                  </span>
                ) : (
                  logs.map((entry, idx) => (
                    <div
                      key={idx}
                      className={`text-[10px] font-mono py-1 px-2 flex items-start gap-2 ${
                        idx === 0 ? "" : "border-t border-white/[0.03]"
                      }`}
                    >
                      <span className={`shrink-0 ${logTone(entry)}`}>{entry}</span>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!showEventLog && (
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
                    <span className={`truncate ${logTone(logs[0])}`}>{logs[0]}</span>
                    <span className="ml-auto opacity-20 text-[8px] shrink-0">
                      {new Date().toLocaleTimeString()}
                    </span>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      <motion.div
        variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
        className="mt-auto p-4 bg-gradient-to-br from-white/[0.05] to-white/[0.01] border border-white/10 rounded-lg shadow-lg"
      >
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
    </motion.div>
  );
}
