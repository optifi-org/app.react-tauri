// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { motion } from "framer-motion";
import { AnimatedNumber } from "./animated_number";

interface StatTileProps {
  label: string;
  value: number;
  unit: string;
  color: string;
}

export function StatTile({ label, value, unit, color }: StatTileProps) {
  return (
    <motion.div className="bg-white/[0.02] border border-white/10 rounded-lg p-5 transition-all shadow-sm">
      <div className="text-[10px] font-bold opacity-40 mb-3 tracking-widest uppercase">
        {label}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-black tracking-tight">
          <AnimatedNumber value={value} />
        </span>
        <span className={`text-xs font-bold ${color}`}>{unit}</span>
      </div>
    </motion.div>
  );
}
