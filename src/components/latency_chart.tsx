// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { motion } from "framer-motion";
import { Line, LineChart, ResponsiveContainer, Tooltip, YAxis } from "recharts";
import type { LatencySample } from "../types/telemetry";

interface LatencyChartProps {
  samples: LatencySample[];
}

export function LatencyChart({ samples }: LatencyChartProps) {
  return (
    <motion.div className="bg-white/[0.02] border border-white/5 rounded-lg p-6 flex-1 flex flex-col min-h-0 relative overflow-hidden">
      <h2 className="text-xs font-bold opacity-30 mb-6 uppercase tracking-[0.2em] relative z-10">
        Real-time Bridge Latency
      </h2>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-1/2 bg-cyan-500/5 blur-[100px] pointer-events-none" />
      <div className="flex-1 min-h-[260px] relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={samples}>
            <YAxis hide domain={[0, "auto"]} />
            <Tooltip
              contentStyle={{
                background: "#111216",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8,
              }}
            />
            <Line
              type="monotone"
              dataKey="val"
              stroke="#22d3ee"
              strokeWidth={3}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
