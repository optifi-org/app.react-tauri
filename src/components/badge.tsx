// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { motion } from "framer-motion";

interface BadgeProps {
  label: string;
  active: boolean;
}

export function Badge({ label, active }: BadgeProps) {
  return (
    <motion.div
      className={`px-3 py-1 rounded text-[9px] font-black border transition-all flex items-center gap-1.5 ${
        active
          ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-400 neon-glow"
          : "bg-red-500/10 border-red-500/40 text-red-500"
      }`}
    >
      {active && (
        <motion.span
          className="w-1.5 h-1.5 rounded-full bg-cyan-400"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
      {label}: {active ? "ONLINE" : "OFFLINE"}
    </motion.div>
  );
}
