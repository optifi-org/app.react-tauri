<!--
Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.
-->
# OptiFi React-Tauri App (`app/react-tauri`)

`app/react-tauri` (GitHub `optifi-org/app.react-tauri`) is a real-time desktop dashboard that interfaces with `core/engine` over local IPC. It is built with **Tauri v2** (Rust) and **React 19** (Vite + TypeScript + Tailwind CSS + Framer Motion + Recharts).

## Documentation

- [Documentation Protocol](docs/DOC_PROTOCOL.md) — Standards for technical documentation across OptiFi repos
- [System Overview](docs/overview.md) — Tauri + React architecture, privilege separation, and documentation map
- [IPC & Tauri Event Protocols](docs/protocols/ipc_and_events.md) — Host IPC contract, Tauri events, and reconnect mechanics
- Module References:
  - [Rust Tauri Backend Modules](docs/backend/rust_modules.md)
  - [React & TypeScript UI Modules](docs/ui/react_modules.md)
- [Rework Changelog](docs/changelog.md)
- [Pending Improvements & Deferred Fixes](docs/pending_improvements.md)
- OS Build Guides: [Ubuntu / Debian](docs/UBUNTU.md) | [Arch Linux](docs/ARCH.md) | [Windows](docs/WINDOWS.md)

## Running in Development

```bash
npm install
npm run tauri dev
```
