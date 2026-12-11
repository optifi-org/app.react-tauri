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
      className={`px-3 py-1 rounded text-[9px] font-black border transition-colors shadow-sm ${
        active
          ? "bg-cyan-500/10 border-cyan-500/50 text-cyan-400"
          : "bg-red-500/10 border-red-500/50 text-red-500"
      }`}
    >
      {label}: {active ? "ONLINE" : "OFFLINE"}
    </motion.div>
  );
}
