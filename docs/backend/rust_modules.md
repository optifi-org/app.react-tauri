<!--
Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.
-->
# Rust Tauri Backend Modules (`src-tauri/src/`)

> Covers [constants.rs](../../src-tauri/src/config/constants.rs), [protocol.rs](../../src-tauri/src/ipc/protocol.rs), [mod.rs](../../src-tauri/src/ipc/mod.rs), [linux.rs](../../src-tauri/src/ipc/linux.rs), [windows.rs](../../src-tauri/src/ipc/windows.rs), [mock.rs](../../src-tauri/src/ipc/mock.rs), [commands.rs](../../src-tauri/src/commands.rs), [telemetry_worker.rs](../../src-tauri/src/telemetry_worker.rs), [lib.rs](../../src-tauri/src/lib.rs), and [main.rs](../../src-tauri/src/main.rs).

---

## 1. Configuration (`config/constants.rs`)

### Core Understanding & Why Implemented
Centralizes all IPC paths, command strings, message prefixes, Tauri event identifiers, adapter defaults, and polling delays so protocol strings never drift across Rust files or `core/engine`.

### Constants
- **Endpoints & Adapter Defaults**: `LINUX_IPC_SOCKET_PATH`, `WINDOWS_IPC_PIPE_PATH`, `LINUX_ADAPTER_NAME`, `WINDOWS_ADAPTER_NAME`, `DEFAULT_STATIC_IP`, `DEFAULT_GATEWAY_IP`.
- **Commands & Presets**: `IPC_CMD_SET_PERFORMANCE`, `IPC_CMD_SET_BATTERY`, `IPC_CMD_SET_BALANCED`, `IPC_CMD_SCAN_WIFI`, `PRESET_PERFORMANCE`, `PRESET_BATTERY`, `PRESET_BALANCED`.
- **Prefixes & Events**: `IPC_PREFIX_TELEMETRY`, `IPC_PREFIX_MSG`, `IPC_PREFIX_BRIDGE_STATS`, `IPC_PREFIX_WIFI_LIST`, `EVENT_TELEMETRY`, `EVENT_BRIDGE_STATS`, `EVENT_WIFI_LIST`.
- **Timings & Mock**: `IPC_READ_TIMEOUT_MS` (`10`), `IPC_IDLE_YIELD_MS` (`5`), `IPC_RECONNECT_DELAY_SECS` (`5`), `MOCK_READ_DELAY_MS` (`50`), `MOCK_DEFAULT_CREDITS` (`31`).

---

## 2. IPC Protocol Parser (`ipc/protocol.rs`)

### Core Understanding & Why Implemented
Previously line splitting and `match preset.as_str()` lived inline inside `lib.rs` coupled to Tauri `AppHandle`. Moving parsing/formatting into pure functions enables `cargo test` coverage without a GUI runtime.

### Types & Functions
- `TelemetryData`: `{ bytes: u64, usec: u64 }` (`Serialize`, `Deserialize`).
- `BridgeStats`: `{ tx: u64, rx: u64, credits: i64 }` (`Serialize`, `Deserialize`).
- `IpcEvent`: Enum `Telemetry(TelemetryData) | BridgeStats(BridgeStats) | WifiList(Vec<String>)`.
- `preset_to_command(preset: &str) -> Result<&'static str, String>`: Maps `"PERFORMANCE" | "BALANCED" | "BATTERY"` to IPC command constants.
- `format_ipc_command(cmd: &str) -> String`: Ensures trailing `\n` termination.
- `parse_ipc_line(line: &str) -> Option<IpcEvent>`: Parses `TELEMETRY|...`, `MSG|BRIDGE_STATS|...`, and `MSG|WIFI_LIST|...`.

---

## 3. IPC Bridges (`ipc/mod.rs`, `linux.rs`, `windows.rs`, `mock.rs`)

### Core Understanding & Why Implemented
Provides an async transport trait (`IpcBridge`) hiding Linux Unix sockets, Windows Named Pipes, and `MockBridge`.

### Trait Methods (`IpcBridge`)
- `connect(&mut self) -> Result<(), String>`: Opens stream and clears `pending_line`.
- `disconnect(&mut self)`: Drops `self.reader = None` and clears `pending_line`. Added during rework because the prior implementation never cleared `self.reader` on EOF/error, preventing automatic reconnection.
- `read_line(&mut self) -> Result<String, String>`: Appends into `self.pending_line` using `BufReader::read_line`. Keeping `pending_line` on the struct makes `tokio::time::timeout` cancellations safe against partial reads.
- `write_command(&mut self, cmd: &str) -> Result<(), String>`: Formats with `format_ipc_command`, writes, and flushes; calls `self.disconnect()` on I/O failure.
- `is_connected(&self) -> bool`: Returns `self.reader.is_some()`.

---

## 4. Tauri Commands & Telemetry Worker (`commands.rs`, `telemetry_worker.rs`, `lib.rs`, `main.rs`)

- **`AppState`** (`commands.rs`): Holds `bridge: Arc<Mutex<Box<dyn IpcBridge>>>`.
- **`PlatformInfo`** (`commands.rs`): Serializes `{ os, adapterName, staticIp, gatewayIp }` cleanly to camelCase JSON.
- **`set_preset`**, **`scan_wifi`**, **`get_connection_status`**, **`get_platform_info`** (`commands.rs`): Tauri `#[tauri::command]` handlers.
- **`run_telemetry_loop` / `ensure_connected` / `pump_ipc_events` / `dispatch_line`** (`telemetry_worker.rs`): Connects every `5s`, reads with `10ms` timeout, calls `disconnect()` on EOF/error, and sleeps `5ms` outside the `Mutex` on timeout so outbound commands never starve.
- **`create_platform_bridge` & `run`** (`lib.rs`): Instantiates `LinuxBridge` / `WindowsBridge` / `MockBridge`, disables `WEBKIT_DISABLE_DMABUF_RENDERER` on Linux, spawns `run_telemetry_loop`, and registers all 4 Tauri commands.
- **`main`** (`main.rs`): Entrypoint invoking `optifi_ui_lib::run()`.

> For Rust backend pending improvements, see [pending_improvements.md](../pending_improvements.md).
