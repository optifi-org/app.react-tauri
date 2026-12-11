// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

mod commands;
mod config;
mod ipc;
mod telemetry_worker;

use std::sync::Arc;
use tokio::sync::Mutex;

use commands::{
    get_connection_status, get_platform_info, scan_wifi, set_preset, AppState,
};
#[cfg(target_os = "linux")]
use config::constants::LINUX_IPC_SOCKET_PATH;
#[cfg(windows)]
use config::constants::WINDOWS_IPC_PIPE_PATH;
use ipc::IpcBridge;
use telemetry_worker::run_telemetry_loop;

fn create_platform_bridge() -> Box<dyn IpcBridge> {
    #[cfg(target_os = "linux")]
    {
        Box::new(ipc::linux::LinuxBridge::new(LINUX_IPC_SOCKET_PATH))
    }
    #[cfg(windows)]
    {
        Box::new(ipc::windows::WindowsBridge::new(WINDOWS_IPC_PIPE_PATH))
    }
    #[cfg(not(any(target_os = "linux", windows)))]
    {
        Box::new(ipc::mock::MockBridge::new())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(target_os = "linux")]
    std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");

    let bridge = create_platform_bridge();
    let bridge_arc = Arc::new(Mutex::new(bridge));
    let bridge_for_worker = Arc::clone(&bridge_arc);

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState { bridge: bridge_arc })
        .setup(move |app| {
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                run_telemetry_loop(handle, bridge_for_worker).await;
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            set_preset,
            scan_wifi,
            get_connection_status,
            get_platform_info
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
