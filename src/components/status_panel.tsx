// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface StatusPanelProps {
  icon: ReactNode;
  label: string;
  value: string;
  active: boolean;
}

export function StatusPanel({ icon, label, value, active }: StatusPanelProps) {
  return (
    <motion.div
      className={`border rounded-lg p-4 transition-all ${
        active
          ? "bg-emerald-500/5 border-emerald-500/20 emerald-glow"
          : "bg-white/[0.02] border-white/10 hover:bg-white/[0.04] hover:border-white/15"
      }`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className={active ? "text-emerald-400" : "text-white/35"}>{icon}</span>
        <span className="text-[10px] font-black uppercase tracking-widest text-white/45">
          {label}
        </span>
        {active && (
          <motion.span
            className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 ripple-pulse"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>
      <div
        className={`text-[11px] font-bold truncate ${
          active ? "text-white" : "text-white/60"
        }`}
      >
        {value}
      </div>
    </motion.div>
  );
}
