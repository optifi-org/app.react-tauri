<!--
Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.
-->
# React & TypeScript UI Modules (`src/`)

> Covers [constants.ts](../../src/config/constants.ts), [telemetry.ts](../../src/types/telemetry.ts), [ipc_service.ts](../../src/services/ipc_service.ts), [use_optifi_telemetry.ts](../../src/hooks/use_optifi_telemetry.ts), `src/components/*`, [App.tsx](../../src/App.tsx), and [App.css](../../src/App.css).

---

## 1. Constants & Types (`config/constants.ts`, `types/telemetry.ts`)

### Core Understanding & Why Implemented
Removes magic command strings, event names, timer intervals, and `any` types from components. Every IPC name and timing value is typed (`as const`) in one file, satisfying TypeScript `strict`, `noUnusedLocals`, and `noUnusedParameters`.

### Symbols
- `TAURI_CMD`: `GET_CONNECTION_STATUS`, `GET_PLATFORM_INFO`, `SET_PRESET`, `SCAN_WIFI`.
- `TAURI_EVENT`: `TELEMETRY`, `BRIDGE_STATS`, `WIFI_LIST`.
- `POLL_INTERVAL_MS`: `CONNECTION_CHECK` (`2000`), `UI_SYNC_20HZ` (`50`).
- `HISTORY_LIMITS`: `LATENCY_SAMPLES` (`100`), `PPS_BUCKETS` (`20`), `LOG_ENTRIES` (`50`).
- `MAX_USB_CREDITS` (`32`), `DEFAULT_PRESET`, `DEFAULT_BRIDGE_STATS`, `DEFAULT_PLATFORM_INFO`, `PRESET_DEFINITIONS`.
- Types: `TelemetryData`, `BridgeStats`, `Preset`, `PlatformInfo`, `LatencySample`, `UiStats`.

---

## 2. IPC Service & Telemetry Hook (`services/ipc_service.ts`, `hooks/use_optifi_telemetry.ts`)

### `ipcService`
Wraps `@tauri-apps/api/core::invoke` and `@tauri-apps/api/event::listen` behind typed methods:
- `getConnectionStatus()`, `getPlatformInfo()`, `setPreset(preset)`, `scanWifi()`
- `onTelemetry(handler)`, `onBridgeStats(handler)`, `onWifiList(handler)`

### `useOptifiTelemetry()`
- **Why Implemented**: Isolates connection polling, Tauri listener lifecycle, 20Hz micro-batching, and rolling PPS calculation out of `App.tsx`.
- **Stale Closure Fix**: Tracks `lastConnectedRef` inside the `2000ms` connection check interval (previously `App.tsx` read `isConnected` from an empty-deps `useEffect`, causing repeated false transition logs).
- **20Hz Batcher**: Accumulates `{ totalLatency, totalBytes, count }` in `bufferRef` and flushes every `50ms`, calculating `avgLat` and a 1-second rolling sum across `20` buckets (`ppsHistoryRef`).
- **Actions**: `changePreset(preset)` and `triggerScan()` (`[RESERVED]`).

---

## 3. Presentational Components (`src/components/*`, `App.tsx`, `App.css`)

| Component | File | Props / Responsibility |
| :--- | :--- | :--- |
| `AnimatedNumber` | [animated_number.tsx](../../src/components/animated_number.tsx) | Framer Motion spring-interpolated integer readout (`useSpring`, `useTransform`). |
| `Badge` | [badge.tsx](../../src/components/badge.tsx) | `ONLINE` / `OFFLINE` pill used for `ENGINE`, `BRIDGE`, and `NAT` status. |
| `HeaderBar` | [header_bar.tsx](../../src/components/header_bar.tsx) | Top bar with status badges and dynamic `platformInfo.adapterName (staticIp)`. |
| `StatTile` | [stat_tile.tsx](../../src/components/stat_tile.tsx) | Metric card rendering `HOST TO ESP` (TX), `ESP TO HOST` (RX), `USB CREDITS`, and `LATENCY`. |
| `StatusPanel` | [status_panel.tsx](../../src/components/status_panel.tsx) | Displays `Internal Path` (`staticIp -> gatewayIp`), `NAT State`, and `Packet Freq` (`PPS`). |
| `LatencyChart` | [latency_chart.tsx](../../src/components/latency_chart.tsx) | Recharts `ResponsiveContainer` + `LineChart` plotting the last `100` latency samples. |
| `PresetCard` | [preset_card.tsx](../../src/components/preset_card.tsx) | Selectable preset tile (`PERFORMANCE`, `BALANCED`, `BATTERY`). |
| `SidebarControls` | [sidebar_controls.tsx](../../src/components/sidebar_controls.tsx) | Renders `PRESET_DEFINITIONS`, animated `System Status` log ticker, and `Live Path` summary. |
| `App` | [App.tsx](../../src/App.tsx) | Pure 4-column grid layout composing `useOptifiTelemetry()` and the components above. |

> For React UI pending improvements, see [pending_improvements.md](../pending_improvements.md).
