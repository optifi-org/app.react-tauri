// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

import { useEffect } from "react";
import { motion } from "framer-motion";
import { TOAST_DISMISS_MS } from "../config/constants";
import type { ToastEntry } from "../types/telemetry";

interface ToastItemProps {
  toast: ToastEntry;
  onDismiss: () => void;
}

export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, TOAST_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const borderColor =
    toast.type === "success"
      ? "border-cyber-emerald/60"
      : toast.type === "warning"
        ? "border-amber-500/60"
        : "border-cyber-neon/60";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 80, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.9 }}
      className={`px-4 py-2.5 rounded-lg bg-cyber-900/90 backdrop-blur border text-xs text-cyber-300 font-mono shadow-lg ${borderColor}`}
    >
      {toast.message}
    </motion.div>
  );
}
