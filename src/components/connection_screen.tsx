// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { motion } from "framer-motion";
import { Radio } from "lucide-react";

const RADAR_NODES = [0, 1, 2, 3, 4, 5] as const;

export function ConnectionScreen() {
  return (
    <motion.div
      key="conn-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: "blur(12px)" }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-cyber-950"
    >
      <div className="grid-bg absolute inset-0 opacity-30" />
      <div className="relative">
        <div className="radar-sweep w-48 h-48 rounded-full border border-cyber-neon/20 flex items-center justify-center">
          <div className="w-32 h-32 rounded-full border border-cyber-neon/10 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border border-cyber-neon/30 flex items-center justify-center">
              <Radio size={24} className="text-cyber-neon animate-pulse" />
            </div>
          </div>
        </div>
        {RADAR_NODES.map((idx) => (
          <motion.div
            key={idx}
            className="absolute w-1.5 h-1.5 bg-cyber-neon/60 rounded-full"
            style={{
              top: `${50 + 42 * Math.sin((idx * Math.PI * 2) / RADAR_NODES.length)}%`,
              left: `${50 + 42 * Math.cos((idx * Math.PI * 2) / RADAR_NODES.length)}%`,
            }}
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 2, repeat: Infinity, delay: idx * 0.3 }}
          />
        ))}
      </div>
      <motion.p
        className="mt-8 text-sm text-cyber-400 tracking-widest uppercase"
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        Searching for Engine…
      </motion.p>
    </motion.div>
  );
}
