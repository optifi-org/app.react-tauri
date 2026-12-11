// Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
// Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
// External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.

use async_trait::async_trait;

#[cfg(target_os = "linux")]
pub mod linux;
pub mod mock;
pub mod protocol;
#[cfg(windows)]
pub mod windows;

#[async_trait]
pub trait IpcBridge: Send + Sync {
    /// Attempt to connect to the core engine IPC endpoint.
    async fn connect(&mut self) -> Result<(), String>;

    /// Reset/drop the current IPC connection so reconnect loops can recover.
    fn disconnect(&mut self);

    /// Read a single newline-delimited message from the IPC stream.
    async fn read_line(&mut self) -> Result<String, String>;

    /// Send a command string to the core engine.
    async fn write_command(&mut self, cmd: &str) -> Result<(), String>;

    /// Check whether the current bridge holds an active stream.
    fn is_connected(&self) -> bool;
}
