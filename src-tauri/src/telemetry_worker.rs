// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

use std::sync::Arc;
use tauri::{AppHandle, Emitter};
use tokio::sync::Mutex;
use tokio::time::{sleep, timeout, Duration};

use crate::config::constants::{
    EVENT_BRIDGE_STATS,
    EVENT_TELEMETRY,
    EVENT_WIFI_LIST,
    IPC_IDLE_YIELD_MS,
    IPC_READ_TIMEOUT_MS,
    IPC_RECONNECT_DELAY_SECS,
};
use crate::ipc::protocol::{parse_ipc_line, IpcEvent};
use crate::ipc::IpcBridge;

pub async fn run_telemetry_loop(handle: AppHandle, bridge: Arc<Mutex<Box<dyn IpcBridge>>>) {
    loop {
        let connected = ensure_connected(&bridge).await;

        if connected {
            pump_ipc_events(&handle, &bridge).await;
        }

        sleep(Duration::from_secs(IPC_RECONNECT_DELAY_SECS)).await;
    }
}

async fn ensure_connected(bridge: &Arc<Mutex<Box<dyn IpcBridge>>>) -> bool {
    let mut guard = bridge.lock().await;
    if guard.is_connected() {
        return true;
    }

    match guard.connect().await {
        Ok(()) => {
            println!("[IPC] Connected to Core Engine.");
            true
        }
        Err(e) => {
            eprintln!(
                "[IPC] Connection failed: {}. Retrying in {}s...",
                e, IPC_RECONNECT_DELAY_SECS
            );
            false
        }
    }
}

async fn pump_ipc_events(handle: &AppHandle, bridge: &Arc<Mutex<Box<dyn IpcBridge>>>) {
    loop {
        let read_result = {
            let mut guard = bridge.lock().await;
            timeout(Duration::from_millis(IPC_READ_TIMEOUT_MS), guard.read_line()).await
        };

        match read_result {
            Ok(Ok(line)) => dispatch_line(handle, &line),
            Ok(Err(e)) => {
                eprintln!("[IPC] Read error: {}. Resetting link...", e);
                let mut guard = bridge.lock().await;
                guard.disconnect();
                break;
            }
            Err(_) => {
                // Release the mutex briefly so outbound commands (e.g., set_preset) never starve.
                sleep(Duration::from_millis(IPC_IDLE_YIELD_MS)).await;
            }
        }
    }
}

fn dispatch_line(handle: &AppHandle, line: &str) {
    if let Some(event) = parse_ipc_line(line) {
        match event {
            IpcEvent::Telemetry(data) => {
                let _ = handle.emit(EVENT_TELEMETRY, data);
            }
            IpcEvent::BridgeStats(stats) => {
                let _ = handle.emit(EVENT_BRIDGE_STATS, stats);
            }
            IpcEvent::WifiList(ssids) => {
                let _ = handle.emit(EVENT_WIFI_LIST, ssids);
            }
        }
    }
}
