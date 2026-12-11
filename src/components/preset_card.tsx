// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

interface PresetCardProps {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  description: string;
}

export function PresetCard({
  active,
  onClick,
  icon,
  label,
  description,
}: PresetCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`p-4 rounded-lg border cursor-pointer transition-colors shadow-sm ${
        active
          ? "bg-cyan-500/10 border-cyan-500/50 text-cyan-400"
          : "bg-white/2 border-white/5 opacity-60 hover:opacity-100"
      }`}
    >
      <div className="flex items-center gap-3 mb-1">
        {icon}
        <span className="text-xs font-black tracking-tighter uppercase">{label}</span>
        {active && <ChevronRight size={14} className="ml-auto" />}
      </div>
      <p className={`text-[9px] ${active ? "opacity-80" : "opacity-50"}`}>
        {description}
      </p>
    </motion.div>
  );
}
