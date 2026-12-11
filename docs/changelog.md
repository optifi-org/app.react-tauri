<!--
Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.
-->
# Frontend Rework & Verification Log

> Follows [DOC_PROTOCOL.md](DOC_PROTOCOL.md).

---

## Rework History

| Area | Legacy Source | Refactored Target | Key Improvements & Fixes |
| :--- | :--- | :--- | :--- |
| **Rust Config & Protocol** | Inline command/prefix literals inside `lib.rs` | `src-tauri/src/config/constants.rs`, `src-tauri/src/ipc/protocol.rs` | Centralized constants matching `core/engine`; added unit-tested `parse_ipc_line` & `preset_to_command`. |
| **Rust IPC Transports** | `src-tauri/src/ipc/{mod.rs,linux.rs,windows.rs,mock.rs}` | Same files with `disconnect()` + `pending_line` | Fixed EOF/error never resetting `is_connected()`; added cancel-safe `pending_line` buffering for `10ms` timeouts. |
| **Rust Worker & Commands** | Mixed into 157-line `lib.rs` | `commands.rs`, `telemetry_worker.rs`, thin `lib.rs` | Released mutex for `5ms` on idle timeout to prevent `set_preset` starvation; added `get_platform_info`. |
| **TypeScript Config & Service** | Inline strings & `any` props inside `App.tsx` | `src/config/constants.ts`, `src/types/telemetry.ts`, `src/services/ipc_service.ts` | Strict TypeScript typing (`strict`, `noUnusedLocals`); centralized Tauri command/event names. |
| **React Hook & Components** | Monolithic 285-line `App.tsx` | `src/hooks/use_optifi_telemetry.ts`, `src/components/*`, `src/App.tsx` | Fixed stale `isConnected` closure in polling interval; dynamic OS adapter/IP display; modular components. |

---

## Verification Matrix

| Check | Command | Outcome |
| :--- | :--- | :--- |
| **TypeScript & Vite Build** | `npm run build` (`tsc && vite build`) | Passed with zero TypeScript or bundler errors. |
| **Rust Unit Tests** | `cargo test --manifest-path src-tauri/Cargo.toml` | Compiled with zero warnings; `4/4` tests passed in `ipc::protocol::tests`. |
| **Windows Target / Live IPC** | `cargo tauri build` / runtime against `core/engine` | Not run on this Linux host without elevated `core/engine` running. |
