<!--
Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.
-->
# OptiFi React-Tauri App — Architecture & System Overview

> Follows [DOC_PROTOCOL.md](DOC_PROTOCOL.md). For pending improvements and deferred fixes, see [pending_improvements.md](pending_improvements.md).

---

## 1. Core Understanding

**OptiFi React-Tauri** (`app/react-tauri`, GitHub `optifi-org/app.react-tauri`) is an unprivileged **Tauri v2 (Rust) + React 19 (TypeScript)** desktop dashboard that monitors and controls the privileged `core/engine` daemon.

### Why This Architecture Was Chosen
1. **Privilege Separation**: `core/engine` runs as `root` (Linux) or `Administrator` (Windows) to manage TUN/TAP interfaces, routes, and USB endpoints. Running the webview inside an unprivileged user-space Tauri process prevents UI rendering code from holding elevated permissions.
2. **Typed Async IPC Boundary**: Rust manages OS-specific stream transport (Tokio `UnixStream` on Linux, `NamedPipeClient` on Windows) and sanitizes raw line-delimited text into typed Tauri events (`telemetry-event`, `bridge-stats-event`, `wifi-list-event`) before crossing into the React layer.
3. **20Hz Micro-Batched Rendering**: Streaming per-packet IPC messages directly into `setState` would thrash React reconciliation at high packet rates. Instead, `useOptifiTelemetry` accumulates incoming telemetry in a `useRef` buffer and flushes to React state at a fixed `50ms` (`20Hz`) cadence.

```mermaid
flowchart LR
    CORE["core/engine Daemon"] <-->|"Unix Socket / Named Pipe"| BR["Rust IpcBridge (LinuxBridge / WindowsBridge / MockBridge)"]
    BR <-->|"10ms read timeout + 5s reconnect"| WRK["telemetry_worker.rs"]
    WRK -->|"parse_ipc_line() -> emit"| EV["Tauri Event Bus"]
    EV --> HOOK["useOptifiTelemetry Hook (20Hz Batcher)"]
    HOOK --> UI["React Dashboard Components"]
    UI -->|"invoke()"| CMD["commands.rs"]
    CMD --> BR
```

---

## 2. Documentation Map

- **Protocols**: [protocols/ipc_and_events.md](protocols/ipc_and_events.md)
- **Backend (`src-tauri/src/`)**: [backend/rust_modules.md](backend/rust_modules.md)
- **UI (`src/`)**: [ui/react_modules.md](ui/react_modules.md)
- **Planning & History**: [pending_improvements.md](pending_improvements.md), [changelog.md](changelog.md)
- **OS Setup Guides**: [ARCH.md](ARCH.md), [UBUNTU.md](UBUNTU.md), [WINDOWS.md](WINDOWS.md)
