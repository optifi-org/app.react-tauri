// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { motion } from "framer-motion";
import { MAX_USB_CREDITS } from "../config/constants";

interface ArcGaugeProps {
  value: number;
  max?: number;
}

const RADIUS = 40;
const CX = 50;
const CY = 50;
const START_ANGLE = 135;
const END_ANGLE = 405;
const SWEEP_DEG = END_ANGLE - START_ANGLE;

function polarToCartesian(angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CX + RADIUS * Math.cos(rad),
    y: CY + RADIUS * Math.sin(rad),
  };
}

export function ArcGauge({ value, max = MAX_USB_CREDITS }: ArcGaugeProps) {
  const pct = Math.max(0, Math.min(value / max, 1));
  const activeAngle = START_ANGLE + SWEEP_DEG * pct;

  const bgStart = polarToCartesian(START_ANGLE);
  const bgEnd = polarToCartesian(END_ANGLE);
  const arcStart = polarToCartesian(START_ANGLE);
  const arcEnd = polarToCartesian(activeAngle);

  const bgPath = `M ${bgStart.x} ${bgStart.y} A ${RADIUS} ${RADIUS} 0 1 1 ${bgEnd.x} ${bgEnd.y}`;
  const largeArcFlag = SWEEP_DEG * pct > 180 ? 1 : 0;
  const arcPath = `M ${arcStart.x} ${arcStart.y} A ${RADIUS} ${RADIUS} 0 ${largeArcFlag} 1 ${arcEnd.x} ${arcEnd.y}`;

  const color = pct > 0.6 ? "#22d3ee" : pct > 0.25 ? "#fbbf24" : "#f87171";
  const isCritical = value < 5;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 100 100" className={`w-28 h-28 ${isCritical ? "critical-pulse" : ""}`}>
        <path d={bgPath} fill="none" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
        <motion.path
          d={arcPath}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
        <text
          x={CX}
          y={CY - 2}
          textAnchor="middle"
          fill="white"
          fontSize="18"
          fontWeight="bold"
          fontFamily="var(--font-mono)"
        >
          {value}
        </text>
        <text x={CX} y={CY + 12} textAnchor="middle" fill="#6b7280" fontSize="8">
          / {max}
        </text>
      </svg>
    </div>
  );
}
