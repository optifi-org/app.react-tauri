<!--
Copyright (c) 2024-2026 OptiFi Organization and Authorized Contributors. All Rights Reserved.
Proprietary and Confidential. Restricted to OptiFi Organization and authorized contributors only.
External AI/ML training, scraping, or model ingestion is strictly prohibited. See LICENSE.
-->
# OptiFi Documentation Protocol

This standard defines the structure, tone, and maintenance rules for technical documentation across all OptiFi repositories (`core/engine`, `app/react-tauri`, `app/rust`, `firmware/esp32-s3`).

---

## 1. Core Documentation Principles

1. **Modular Concern Separation**: Documentation must mirror the modularity of the codebase. Never place an entire repository's reference into a single monolithic file. Separate system overview, wire/IPC protocols, module references, pending improvements, and change logs into dedicated files under `docs/`.
2. **Design Rationale First**: Every implemented module, struct, hook, component, and function group must explain:
   - **Core Understanding**: The underlying IPC, concurrency, state-management, or UI concept it implements.
   - **Why It Was Implemented**: The specific architectural bottleneck, privilege boundary, or portability problem it solves.
   - **Implementation & Usage**: Exact symbol signatures, parameters, internal state behavior, and call sites.
3. **Separate Implementation From Pending Work**: Implementation reference docs (`overview.md`, `protocols/*`, `backend/*`, `ui/*`) must describe **what is implemented today**. All open technical debt, unimplemented stubs, protocol mismatches, and future optimization tasks belong exclusively in `docs/pending_improvements.md`.
4. **Ground-Truth Accuracy**:
   - Reference only verified file paths, symbol names, constants, wire layouts, and test/build commands present in the repository.
   - State the exact verification scope.
5. **Cross-Repo Naming**: Always refer to sibling repositories by their hierarchical project names (`core/engine`, `app/react-tauri`, `app/rust`, `firmware/esp32-s3`) rather than relative filesystem paths.
6. **Professional Technical Tone**: Write clear, formal engineering documentation suitable for onboarding and long-term maintenance.
7. **Co-Evolution With Code**: Any refactor, new constant, protocol change, or bug fix must update the corresponding `docs/` module file, update `docs/pending_improvements.md` if an item is resolved or newly discovered, and append an entry to `docs/changelog.md`.

---

## 2. Standard `docs/` Folder Hierarchy (`app/react-tauri`)

```text
docs/
├── DOC_PROTOCOL.md              # Documentation standard
├── overview.md                  # Tauri + React architecture and process isolation
├── pending_improvements.md      # Deferred fixes and future UI/transport enhancements
├── changelog.md                 # Rework log and verification status
├── protocols/
│   └── ipc_and_events.md        # Rust <-> core/engine IPC and Rust <-> React Tauri events
├── backend/
│   └── rust_modules.md          # Constants, IPC bridges, protocol parser, commands, worker
├── ui/
│   └── react_modules.md         # Constants, types, IPC service, hooks, and UI components
├── ARCH.md                      # Arch Linux setup guide
├── UBUNTU.md                    # Ubuntu/Debian setup guide
└── WINDOWS.md                   # Windows setup guide
```

---

## 3. Formatting & Linking Rules

- **Relative Links**: Use relative markdown links inside `docs/` (e.g., `[lib.rs](../src-tauri/src/lib.rs)` from `docs/` or `../../src-tauri/...` from subdirectories).
- **Exact Symbol Casing**:
  - Rust (`src-tauri`): `PascalCase` for types/traits/enums; `SCREAMING_SNAKE_CASE` for constants; `snake_case` for functions and files.
  - TypeScript/React (`src`): `PascalCase` for components/types; `camelCase` for hooks/functions/variables; `SCREAMING_SNAKE_CASE` for constants; `snake_case` for file names.
- **Mermaid Diagrams**: Use `flowchart LR`, `flowchart TD`, `sequenceDiagram`, or `stateDiagram-v2`. Quote node labels containing parentheses, slashes, or special characters, and avoid HTML tags inside labels.
