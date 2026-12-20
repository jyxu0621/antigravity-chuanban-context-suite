# Antigravity Chuanban Theme Optimization Suite

[简体中文](README.md) · **English**

A Claude warm-paper UI and performance optimization suite for Google Antigravity 2.x (verified on `2.42.0`), running strictly over **Chrome DevTools Protocol (CDP)** without modifying official `app.asar`.

By default, the suite runs in **Pure Chuanban single-daemon mode** (1 process: `AntigravityThemeDaemon`). It builds on [Chuanban Theme Patch `v6.3.19`](https://github.com/Anarcadia/chuanban-antigravity-theme-patch) (theme bridge, 4,583-key localization, and native zero-CDP `Token Analytics` sidebar plugin) and adds four targeted layers: **high-refresh-rate GPU animation-offload CSS**, a **fixed DSH bottom metrics capsule for Chuanban `v6.3.2–v6.3.19+`**, **zero-DOM workbench helpers**, and an **Antigravity `2.38.0+` holiday snow overlay fix**. On upgrade from older installations, `setup.mjs` automatically stops and removes the redundant `ContextViewer` / `AntigravityPatchGuardian` daemon and scheduled task; both remain opt-in via `--with-context-viewer`.

---

## Preview

Live Pure Chuanban `v6.3.19` single-daemon screenshots: clean titlebar with no extra injected widgets, cumulative usage in the native **Token Analytics** sidebar plugin, and the full DSH metrics capsule + hover breakdown card in the composer.

**1. Full Pure Chuanban Workbench (Morandi warm-paper theme + localization + native Token Analytics sidebar; project/conversation list, workspace name, and personal chat lines redacted):**

![Full Pure Chuanban Workbench Preview](assets/preview-workbench-full.png)

**2. Fixed DSH Bottom Metrics Capsule & Native Context Window Hover Card (`入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>`, colored SVG progress ring, cache hit rate, and turn/session totals):**

![Bottom DSH Capsule and Hover Details Card Preview](assets/preview-bottom-pill.png)

<details>
<summary>Optional Add-on Preview: Ultra-Slim ContextViewer <code>v0.8.10</code> Popover (enabled via <code>--with-context-viewer</code>)</summary>

![Optional Context Panel Preview](assets/preview-context-panel.png)

</details>

---

## Architecture and Design Rationale

Combining multiple desktop UI patches commonly introduces three measurable overheads: **continuous compositor repaints from decorative animations on high-refresh displays**, **duplicate CDP daemons competing for memory and DOM mutations**, and **UI/format drift across Antigravity client releases**. This suite addresses each with explicit boundaries:

1. **Single-Daemon Default (Retiring Redundant `ContextViewer` / `PatchGuardian`)**
   - Chuanban `v6.3.19` already ships a native zero-CDP `Token Analytics` plugin and bottom live metrics pill, overlapping with the primary monitoring role of `ContextViewer`.
   - `node scripts/setup.mjs` keeps only Chuanban's `AntigravityThemeDaemon` by default, removing legacy `AntigravityPatchGuardian` processes, OS autostart entries, and live `#ag-context-meter` DOM instances via their disposers—eliminating 1 background Node process, 1 persistent CDP socket, and 1 scheduled task.
   - If you need per-session breakdown panels or the local HTTP 206 streaming file viewer, pass `--with-context-viewer` to opt into the pinned `antigravity-context-viewer` `v0.8.10` (`ab5a41b`) build with [`patches/context-viewer.patch`](patches/context-viewer.patch) and a single-instance startup lock.

2. **High-Refresh GPU Offload & Snow Overlay Fix ([`assets/theme-user-custom.css`](assets/theme-user-custom.css))**
   - Disables 12× `[data-agent-state-dot]` / `agentStateDot` idle pulses, `.shimmer-text-mask/.shimmer-text-content/.shimmer-text-track` mask repaints, per-word streaming `span[style*="fade-in"]` animations, decorative `.animate-pulse/.animate-ping/.animate-bounce`, and full-surface `[class*="backdrop-blur"]` while preserving hover/click feedback.
   - Keeps Antigravity `2.38.0+` `[data-testid="holiday-snow-overlay"]` / `holiday-frost-overlay` transparent with aligned `.surface-composer-card` corners so the composer is never obscured.

3. **Fixed DSH Bottom Metrics Capsule for `v6.3.2–v6.3.19+` ([`assets/theme-user-custom.js`](assets/theme-user-custom.js))**
   - Wraps `window.__ag_render_metrics` in an event-driven hook (zero extra timers, cleaned up via `ctx.onCleanup`), parsing both `inlineHtml` and `tooltipHtml` to render `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` alongside Chuanban's native `<svg class="ag-ctx-ring">` and hover card, while passing `compact` mode through unmodified.

4. **Zero-DOM Workbench Helpers ([`assets/theme-user-custom.js`](assets/theme-user-custom.js))**
   - `Alt+↑` / `Alt+↓` user-turn navigation (non-editable focus only) and manual fold/unfold bars on completed `>= 48`-line code blocks (skipped during streaming).
   - Native `CSS.highlights` bare URL and local path highlighting without mutating text DOM nodes; `Ctrl/Cmd+Click` opens URLs or copies local paths (or opens the Omni HTTP `206 Range` viewer when `--with-context-viewer` is active).
   - Appends contextual items (`@reference`, bare URL actions, compact `/compact` `/plan` `/grill-me` `/learn` `/goal` chips, turn jump) inside Chuanban's native `#ag-custom-context-menu` without intercepting right-click events.

> Core theming and localization are provided by **[Anarcadia/chuanban-antigravity-theme-patch](https://github.com/Anarcadia/chuanban-antigravity-theme-patch)** (`v6.3.19`). [`assets/theme-user-config.json`](assets/theme-user-config.json) enables the sole 4,583-key localization engine, `http://` + `https://` loopback origins, `perfShield`, `cjkTildeFix`, native compact context menu, and monochrome plugin icons while preserving user-selected `preset`, `darkPreset`, and `metricsMode` on upgrade.

---

## Measured Performance and Scope

Before/after profiling results measured on Windows 11 (high-refresh display) with the 14-case closed-loop benchmark on `Antigravity 2.34.0`:

| Metric | Before | After (Measured) | Delta | Pure Chuanban Default Note |
| --- | --- | --- | --- | --- |
| Active GPU animations (6s window) | `131` | **`0`** | `-100%` | Provided by `theme-user-custom.css`; active |
| `RecalcStyle` time (6s window) | `221–371 ms` | **`14 ms`** | `-94% to -96%` | Provided by `theme-user-custom.css`; active |
| `AG-GPU` process CPU usage | `32.6%` | **`2.3%`** | `-92.9%` | Active |
| Frame pacing | Periodic scroll/switch hitches | **`125 FPS`** (`max=10.1 ms`, `jank33=0`) | Zero 33ms jank frames | Active |
| `PatchGuardian` RSS / CPU | `860 MB` / `51.6%` | `20–31 MB` / `0.0–0.6%` | `-96%` / `-99%` | **Retired by default (`0 MB` / `0%`)**; opt-in via `--with-context-viewer` |

*Scope note: GPU animation, `RecalcStyle`, and FPS traces were collected on `Antigravity 2.34.0`. On `Antigravity 2.42.0` (`v6.3.19-pure`), functional, CDP injection, single-daemon, and zero-error live verification passed without re-running the 14-case GPU trace suite.*

---

## Quick Start

Prerequisites: **Node.js `>= 22.0.0`** and **Git**.

### One-Sentence Prompt for AI Agents

> Clone (or pull latest `main` of) `https://github.com/jyxu0621/antigravity-chuanban-context-suite` into `~/.gemini/config/skills/antigravity-chuanban-context-suite`, read `SKILL.md` and `README.en.md`, and run `node scripts/setup.mjs` followed by `node scripts/verify.mjs` to deploy and verify the Pure Chuanban `v6.3.19` suite (automatically retiring legacy ContextViewer; stay in pure CDP mode, do not modify `app.asar`, and do not force-kill Antigravity).

### Manual Install or Upgrade

**Windows (PowerShell):**

```powershell
# Fresh install
git clone https://github.com/jyxu0621/antigravity-chuanban-context-suite.git "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"
cd "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"

# Existing install upgrade
git pull --ff-only origin main

# Optional: preview resolved paths without modifying files
node scripts/setup.mjs --dry-run

# Install or upgrade (Pure Chuanban single-daemon default; auto-retires legacy ContextViewer)
node scripts/setup.mjs
```

**macOS / Linux:**

```bash
git clone https://github.com/jyxu0621/antigravity-chuanban-context-suite.git ~/.gemini/config/skills/antigravity-chuanban-context-suite
cd ~/.gemini/config/skills/antigravity-chuanban-context-suite
node scripts/setup.mjs
```

### Common Flags

| Flag | Purpose |
| --- | --- |
| `--dry-run` | Print resolved paths and mode without changing any files |
| `--with-context-viewer` | Opt in to ultra-slim `ContextViewer v0.8.10`, single-instance `AntigravityPatchGuardian`, and the HTTP 206 Omni viewer |
| `--fonts-from <dir>` | Pass downloaded Chuanban font folder ([Google Drive](https://drive.google.com/drive/folders/1NX92SgVUqtSjWg6bt6sIJXy-cn7J_boC)); auto-adds `--retire-super-ttc` on Windows when split `SarasaUiSC-*.ttf` files are present |
| `--retire-super-ttc` / `--skip-super-ttc-fix` | Explicitly retire or skip replacing Windows `791 MB` `Sarasa-SuperTTC.ttc` with split TTFs |
| `--go-mem-limit <val\|off>` | Set or unset user-level `GOMEMLIMIT` (`1536MiB`/`2GiB`/`2500MiB`/`3GiB`/`4GiB`/`off`) to softly cap Go `language_server` memory |
| `--theme-repo-dir <dir>` | Custom clone path for Chuanban theme repo (default: `~/.gemini/antigravity/chuanban-theme-repo`) |
| `--context-viewer-dir <dir>` | Custom clone path for `antigravity-context-viewer` (used with `--with-context-viewer`) |
| `--latest` / `--skip-tests` / `--skip-verify` | Patch against upstream `HEAD` / skip ContextViewer unit tests / skip final `verify.mjs` |

---

## Verification, Limitations, and Rollback

### Verification

```bash
# Full verification (static config, clean official app.asar, daemon count, live CDP DOM/CSS/bottom pill)
node scripts/verify.mjs

# Static and daemon checks only (when Antigravity is closed)
node scripts/verify.mjs --skip-cdp

# Optional maintenance utilities (read-only / reversible)
node scripts/go-mem-limit.mjs --status
node scripts/storage-maintenance.mjs --status
```

Passing criteria in Pure Chuanban default mode: `ok: true`, `mode: "pure-chuanban"`, `cleanOfficialAsar: true`, `daemons.patchGuardianPids: []`, `cdp.state.dshBottomPillHooked: true`, `cdp.state.contextMeterMounted: false`, and `remediations: []`.

### Limitations

1. **One manual relaunch if CDP was not enabled**: If Antigravity was already running without `--remote-debugging-port`, `setup.mjs` will not force-kill the host process; quit and relaunch once from the updated shortcut, then run `node scripts/verify.mjs`.
2. **No Omni streaming preview or breakdown popover in default mode**: Omni relies on `PatchGuardian`'s loopback gateway, so Pure Chuanban mode hides the Omni menu item and falls back to copying local paths on `Ctrl/Cmd+Click`. Run `node scripts/setup.mjs --with-context-viewer` to re-enable both.
3. **Client DOM coupling**: The bottom capsule parser and snow-overlay fix track Antigravity 2.x and Chuanban `v6.3.x` hooks; major upstream UI refactors require pulling a matching suite update.

### Rollback

Overwritten user files are backed up under `<STATE_DIR>/backups/skill-setup/`. Stopping Chuanban's daemon (plus `AntigravityPatchGuardian` if `--with-context-viewer` was enabled) and uninstalling Chuanban restores stock Antigravity UI on reload or restart; official `app.asar` remains untouched.

---

## Repository Layout

```text
antigravity-chuanban-context-suite/
├── .gitattributes                       # Keeps .patch byte-exact with LF line endings
├── SKILL.md                             # Antigravity skill definition and execution rules
├── README.md                            # Chinese documentation
├── README.en.md                         # English documentation
├── assets/
│   ├── preview-workbench-full.png       # Pure Chuanban v6.3.19 workbench preview (redacted)
│   ├── preview-bottom-pill.png          # Fixed DSH bottom metrics capsule & hover card preview
│   ├── preview-context-panel.png        # Optional ContextViewer popover preview
│   ├── theme-user-config.json           # Adapted Chuanban v6.3.19 user/config.json
│   ├── theme-user-custom.css            # High-refresh GPU offload & snow-overlay fix CSS
│   ├── theme-user-custom.js             # DSH bottom capsule & zero-DOM workbench helpers
│   └── antigravity-patch-guardian.mjs   # Optional single-instance CDP + Omni bridge (--with-context-viewer)
├── patches/
│   └── context-viewer.patch             # Optional slim & zero-lag patch over upstream@ab5a41b (v0.8.10)
└── scripts/
    ├── setup.mjs                        # Cross-platform idempotent installer (Pure Chuanban default)
    ├── verify.mjs                       # Mode-aware static, daemon, and live CDP verification
    ├── go-mem-limit.mjs                 # Optional user-level GOMEMLIMIT helper
    └── storage-maintenance.mjs          # Read-only storage audit & move-only lossless archiver
```
