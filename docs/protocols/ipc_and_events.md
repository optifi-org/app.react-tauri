<!--
Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.
-->
# IPC & Tauri Event Protocols

> Documents the communication contracts between `core/engine`, the Rust Tauri backend, and the React UI. For open protocol gaps and enhancements, see [pending_improvements.md](../pending_improvements.md).

---

## 1. Host IPC Transport (`core/engine` <-> Rust)

| OS | Endpoint Constant | Transport |
| :--- | :--- | :--- |
| Linux | `LINUX_IPC_SOCKET_PATH` (`/tmp/optifi.sock`) | `tokio::net::UnixStream` wrapped in `BufReader` |
| Windows | `WINDOWS_IPC_PIPE_PATH` (`\\.\pipe\OptiFiCommandPipe`) | `tokio::net::windows::named_pipe::ClientOptions` wrapped in `BufReader` |
| Other | `MockBridge` | In-memory synthetic packet generator (`50ms` interval) |

### Outbound Commands (`app/react-tauri` -> `core/engine`)
| Command | Tauri Trigger | Status | Behavior |
| :--- | :--- | :--- | :--- |
| `SET_PERFORMANCE\n` | `set_preset("PERFORMANCE")` | `[ACTIVE]` | Switches `core/engine` poll sleep to `0 us` and forwards `OPTIFI_CTRL_SET_MODE` to `firmware/esp32-s3`. |
| `SET_BALANCED\n` | `set_preset("BALANCED")` | `[ACTIVE]` | Switches `core/engine` poll sleep to `100 us`. |
| `SET_BATTERY\n` | `set_preset("BATTERY")` | `[ACTIVE]` | Switches `core/engine` poll sleep to `1000 us`. |
| `SCAN_WIFI\n` | `scan_wifi()` | `[PARTIAL]` | Parsed by `core/engine` IPC server (`m_pendingScan = true`). |

### Inbound Lines (`core/engine` -> `app/react-tauri`)
| Line Format | Parsed Enum (`IpcEvent`) | Tauri Event | Status |
| :--- | :--- | :--- | :--- |
| `TELEMETRY\|<bytes>\|<usec>\n` | `IpcEvent::Telemetry(TelemetryData)` | `telemetry-event` | `[ACTIVE]` |
| `MSG\|BRIDGE_STATS\|<tx>\|<rx>\|<credits>\n` | `IpcEvent::BridgeStats(BridgeStats)` | `bridge-stats-event` | `[ACTIVE]` |
| `MSG\|WIFI_LIST\|<csv>\n` | `IpcEvent::WifiList(Vec<String>)` | `wifi-list-event` | `[RESERVED]` |

---

## 2. Reconnect & Concurrency Sequence

```mermaid
sequenceDiagram
    participant UI as React UI
    participant CMD as commands.rs
    participant WRK as telemetry_worker.rs
    participant BR as LinuxBridge / WindowsBridge
    participant CORE as core-engine

    WRK->>BR: connect() every 5s when !is_connected()
    BR-->>CORE: Open Unix socket / Named pipe
    loop Read Loop
        WRK->>BR: timeout(10ms, read_line())
        alt Complete line
            BR-->>WRK: Ok(line)
            WRK->>UI: emit(EVENT_TELEMETRY / EVENT_BRIDGE_STATS / EVENT_WIFI_LIST)
        else Read timeout
            WRK->>WRK: sleep(5ms) outside mutex so commands acquire lock
        else EOF or I/O error
            BR->>BR: disconnect() resets reader = None
            WRK->>WRK: break to 5s reconnect loop
        end
    end
    UI->>CMD: invoke("set_preset", { preset })
    CMD->>BR: write_command(cmd)
```
