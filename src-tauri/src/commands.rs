// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

use std::sync::Arc;
use serde::Serialize;
use tokio::sync::Mutex;

#[cfg(not(windows))]
use crate::config::constants::LINUX_ADAPTER_NAME;
#[cfg(windows)]
use crate::config::constants::WINDOWS_ADAPTER_NAME;
use crate::config::constants::{DEFAULT_GATEWAY_IP, DEFAULT_STATIC_IP, IPC_CMD_SCAN_WIFI};
use crate::ipc::protocol::preset_to_command;
use crate::ipc::IpcBridge;

pub struct AppState {
    pub bridge: Arc<Mutex<Box<dyn IpcBridge>>>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlatformInfo {
    pub os: &'static str,
    pub adapter_name: &'static str,
    pub static_ip: &'static str,
    pub gateway_ip: &'static str,
}

#[tauri::command]
pub async fn set_preset(state: tauri::State<'_, AppState>, preset: String) -> Result<(), String> {
    let command = preset_to_command(&preset)?;
    let mut bridge = state.bridge.lock().await;
    bridge.write_command(command).await
}

#[tauri::command]
pub async fn scan_wifi(state: tauri::State<'_, AppState>) -> Result<(), String> {
    let mut bridge = state.bridge.lock().await;
    bridge.write_command(IPC_CMD_SCAN_WIFI).await
}

#[tauri::command]
pub async fn get_connection_status(state: tauri::State<'_, AppState>) -> Result<bool, String> {
    let bridge = state.bridge.lock().await;
    Ok(bridge.is_connected())
}

#[tauri::command]
pub fn get_platform_info() -> PlatformInfo {
    #[cfg(windows)]
    {
        PlatformInfo {
            os: "windows",
            adapter_name: WINDOWS_ADAPTER_NAME,
            static_ip: DEFAULT_STATIC_IP,
            gateway_ip: DEFAULT_GATEWAY_IP,
        }
    }
    #[cfg(not(windows))]
    {
        PlatformInfo {
            os: "linux",
            adapter_name: LINUX_ADAPTER_NAME,
            static_ip: DEFAULT_STATIC_IP,
            gateway_ip: DEFAULT_GATEWAY_IP,
        }
    }
}
