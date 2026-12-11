// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { motion } from "framer-motion";
import { AnimatedNumber } from "./animated_number";
import { MiniSparkline } from "./mini_sparkline";

interface StatTileProps {
  label: string;
  value: number;
  unit: string;
  color: string;
  sparkData?: number[];
  sparkColor?: string;
  glowClass?: string;
}

function formatUnit(value: number, unit: string): string {
  if (unit === "μs") {
    return value >= 1000 ? "ms" : "μs";
  }
  if (unit === "TX" || unit === "RX") {
    if (value >= 1_048_576) return "MB";
    if (value >= 1024) return "KB";
    return "B";
  }
  return unit;
}

function thresholdColor(value: number, unit: string, fallback: string): string {
  if (unit === "μs") {
    if (value > 5000) return "text-red-400";
    if (value > 2000) return "text-amber-400";
    return fallback;
  }
  if ((unit === "TX" || unit === "RX") && value >= 1_048_576) {
    return "text-cyber-violet";
  }
  if ((unit === "TX" || unit === "RX") && value >= 1024) {
    return "text-amber-400";
  }
  return fallback;
}

export function StatTile({
  label,
  value,
  unit,
  color,
  sparkData,
  sparkColor,
  glowClass,
}: StatTileProps) {
  const displayUnit = formatUnit(value, unit);
  const unitColor = thresholdColor(value, unit, color);

  return (
    <motion.div
      className={`bg-white/[0.02] border border-white/10 rounded-lg p-5 transition-all hover:bg-white/[0.04] hover:border-white/20 cursor-default group ${glowClass ?? ""}`}
      whileHover={{ scale: 1.02 }}
    >
      <div className="text-[10px] font-bold opacity-40 mb-2 tracking-widest uppercase">
        {label}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-black tracking-tight">
          <AnimatedNumber value={value} />
        </span>
        <span className={`text-xs font-bold ${unitColor}`}>{displayUnit}</span>
      </div>
      {sparkData && <MiniSparkline data={sparkData} color={sparkColor} />}
    </motion.div>
  );
}
