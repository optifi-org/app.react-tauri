// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { useEffect, useState } from "react";

interface UptimeCounterProps {
  connectedAt: number | null;
}

export function UptimeCounter({ connectedAt }: UptimeCounterProps) {
  const [elapsed, setElapsed] = useState("00:00:00");

  useEffect(() => {
    if (!connectedAt) {
      setElapsed("00:00:00");
      return;
    }
    const id = setInterval(() => {
      const diff = Math.max(0, Math.floor((Date.now() - connectedAt) / 1000));
      const hours = String(Math.floor(diff / 3600)).padStart(2, "0");
      const minutes = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
      const seconds = String(diff % 60).padStart(2, "0");
      setElapsed(`${hours}:${minutes}:${seconds}`);
    }, 1000);
    return () => clearInterval(id);
  }, [connectedAt]);

  return (
    <span className="text-[10px] font-mono text-cyber-500 tabular-nums">
      ▲ {elapsed}
    </span>
  );
}
