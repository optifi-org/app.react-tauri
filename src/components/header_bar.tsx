import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import type { BridgeStats, PlatformInfo } from "../types/telemetry";
import { Badge } from "./badge";

interface HeaderBarProps {
  isConnected: boolean;
  bridgeStats: BridgeStats;
  platformInfo: PlatformInfo;
}

export function HeaderBar({
  isConnected,
  bridgeStats,
  platformInfo,
}: HeaderBarProps) {
  const hasTraffic = bridgeStats.tx > 0 || bridgeStats.rx > 0;

  return (
    <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ opacity: isConnected ? [0.5, 1, 0.5] : 1 }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <Zap
              className={isConnected ? "text-cyan-400" : "text-red-500"}
              size={28}
            />
          </motion.div>
          <h1 className="text-2xl font-black italic tracking-tighter uppercase">
            OptiFi <span className="text-cyan-400">Core</span>
          </h1>
        </div>
        <div className="flex gap-2">
          <Badge label="ENGINE" active={isConnected} />
          <Badge label="BRIDGE" active={isConnected && hasTraffic} />
          <Badge label="NAT" active={isConnected && bridgeStats.rx > 0} />
        </div>
      </div>
      <div className="text-right">
        <p
          className={`text-[10px] uppercase tracking-widest font-bold ${
            isConnected ? "text-emerald-400" : "text-red-500"
          }`}
        >
          {isConnected ? "Engine Link Active" : "Searching for Engine..."}
        </p>
        <p className="text-xs font-bold text-cyan-400 opacity-60">
          {platformInfo.adapterName} ({platformInfo.staticIp})
        </p>
      </div>
    </div>
  );
}
