// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import type { LatencySample } from "../types/telemetry";

interface LatencyChartProps {
  samples: LatencySample[];
}

export function LatencyChart({ samples }: LatencyChartProps) {
  const hasSamples = samples.length > 0;
  const peakLatency = hasSamples ? Math.max(...samples.map((d) => d.val)) : 0;
  const minLatency = hasSamples ? Math.min(...samples.map((d) => d.val)) : 0;
  const avgLatency = hasSamples
    ? Math.round(samples.reduce((sum, d) => sum + d.val, 0) / samples.length)
    : 0;
  const peakIdx =
    samples.length > 1
      ? samples.reduce(
          (maxI, d, i, arr) => (d.val > arr[maxI].val ? i : maxI),
          0,
        )
      : -1;

  return (
    <motion.div className="bg-white/[0.02] border border-white/5 rounded-lg p-6 flex-1 flex flex-col min-h-0 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h2 className="text-xs font-bold opacity-30 uppercase tracking-[0.2em]">
          Real-time Bridge Latency
        </h2>
        <div className="flex items-center gap-4">
          {hasSamples && (
            <>
              <span className="text-[9px] font-mono text-cyber-emerald/60">
                MIN: {minLatency}μs
              </span>
              <span className="text-[9px] font-mono text-cyber-400/60">
                AVG: {avgLatency}μs
              </span>
              <span className="text-[9px] font-mono text-cyber-violet/60">
                PEAK: {peakLatency}μs
              </span>
            </>
          )}
        </div>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-1/2 bg-cyan-500/5 blur-[100px] pointer-events-none" />

      <div className="flex-1 min-h-[260px] relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={samples}>
            <defs>
              <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.03)"
              horizontal={true}
              vertical={false}
            />
            <YAxis hide domain={[0, "auto"]} />
            <Tooltip
              contentStyle={{
                background: "#111216",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8,
                fontSize: 11,
                fontFamily: "var(--font-mono)",
              }}
              formatter={(value: unknown) => [`${String(value ?? 0)} μs`, "Latency"]}
            />
            <Area
              type="monotone"
              dataKey="val"
              stroke="#22d3ee"
              strokeWidth={2.5}
              fill="url(#latencyGrad)"
              dot={false}
              isAnimationActive={false}
            />
            {peakIdx >= 0 && samples[peakIdx]?.val > 0 && (
              <ReferenceDot
                x={peakIdx}
                y={samples[peakIdx].val}
                r={4}
                fill="#a78bfa"
                stroke="#a78bfa"
                strokeWidth={2}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
