// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface PresetCardProps {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  description: string;
  shortcut?: string;
}

export function PresetCard({
  active,
  onClick,
  icon,
  label,
  description,
  shortcut,
}: PresetCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`p-4 rounded-lg border cursor-pointer transition-all relative ${
        active
          ? "bg-cyan-500/10 border-cyan-500/50 text-cyan-400 neon-glow"
          : "bg-white/[0.02] border-white/5 opacity-60 hover:opacity-100 hover:border-white/15"
      }`}
    >
      {active && (
        <motion.div
          layoutId="preset-indicator"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r bg-cyan-400"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
      <div className="flex items-center gap-3 mb-1">
        {icon}
        <span className="text-xs font-black tracking-tighter uppercase">{label}</span>
        {shortcut && (
          <span
            className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded border ${
              active
                ? "border-cyan-500/30 text-cyan-400/60"
                : "border-white/10 text-white/25"
            }`}
          >
            {shortcut}
          </span>
        )}
      </div>
      <p className={`text-[9px] ${active ? "opacity-80" : "opacity-50"}`}>
        {description}
      </p>
    </motion.div>
  );
}
