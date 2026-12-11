<!--
Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.
-->
# App React-Tauri — Pending Improvements & Deferred Fixes

> Centralizes all known technical debt, unimplemented stubs, and future performance/UX enhancements for `app/react-tauri`.

---

## 1. Cross-Repo & Feature Gaps

| Item | Status | Location | Action Needed |
| :--- | :--- | :--- | :--- |
| **Wi-Fi Scanning UI & Upstream Wiring** | `[RESERVED]` | `commands.rs`, `use_optifi_telemetry.ts` | `scan_wifi`, `triggerScan`, and `wifiList` exist, but no UI component renders a Wi-Fi list because `core/engine` and `firmware/esp32-s3` do not emit `MSG\|WIFI_LIST\|...` yet. |
| **USB Credits & Latency Values** | `[STUBBED UPSTREAM]` | `StatTile`, `LatencyChart` | Displays `credits / 32` and `latency` from `core/engine`, which currently sends hardcoded `32` credits and `50 us` latency. |

---

## 2. Rust Backend Improvements (`src-tauri/src/`)

- **Split Read/Write Halves**: Split `UnixStream` and `NamedPipeClient` into separate `ReadHalf` and `WriteHalf` so outbound `set_preset` commands never wait on the `10ms` `read_line()` mutex hold window.
- **Generic `StreamBridge<S>`**: Deduplicate shared `read_line` / `write_command` logic between `LinuxBridge` and `WindowsBridge` over `AsyncRead + AsyncWrite + Unpin`.
- **Explicit Parse Error Logging**: Replace `.unwrap_or(0)` fallbacks in `parse_ipc_line` (`protocol.rs`) with explicit parse failure logging so malformed payloads do not silently render as `0`.
- **Event-Driven Connection Status**: Emit a Tauri event when IPC link state transitions instead of polling `get_connection_status` every `2s` from React.

---

## 3. React UI Improvements (`src/`)

- **Throughput Metric Display**: `useOptifiTelemetry` accumulates `bufferRef.current.totalBytes`, which can be surfaced as a live throughput tile (KB/s or Mbps).
- **Bundle Size Optimization**: Split `recharts` / `framer-motion` chunks or lazy-load chart components to reduce the `679.69 kB` client bundle.
- **Frontend Unit Tests**: Add Vitest + React Testing Library tests for `useOptifiTelemetry` 20Hz aggregation and preset switching.
- **Pure-Rust Alternative**: Webview + React overhead is addressed by the pure-Rust desktop implementation in `app/rust`.
