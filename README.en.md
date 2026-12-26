# Antigravity Chuanban Plus

[简体中文](README.md) · **English**

A Claude warm-paper UI and performance optimization suite for Google Antigravity 2.x (verified on `2.43.1`), running on a **single-daemon Chrome DevTools Protocol (CDP)** architecture without modifying official `app.asar`.

It builds directly on [Chuanban Theme Patch `v6.4.0`](https://github.com/Anarcadia/chuanban-antigravity-theme-patch) (two-tier decoupled theme engine, native `chrome.i18n` bridge suspending DOM scans with `4,613`-key fallback localization, built-in xterm typography sync, and native zero-CDP `Token Analytics` sidebar plugin) and adds four lightweight user-layer enhancements: **high-refresh-rate GPU animation-offload CSS**, a **fixed DSH bottom metrics capsule for Chuanban `v6.3.2–v6.4.0+`**, **zero-DOM workbench helpers**, and an **Antigravity `2.38.0+` holiday snow overlay fix**. Only one native daemon (`AntigravityThemeDaemon`) runs in the background.

---

## Preview

Live screenshots on Antigravity `2.42.0+` / `2.43.1` + Chuanban `v6.4.0`: clean titlebar with no extra injected widgets, cumulative usage in the native **Token Analytics** sidebar plugin, and the full DSH metrics capsule + hover breakdown card in the composer.

**1. Full Workbench View (Morandi warm-paper theme + localization + native Token Analytics sidebar; project/conversation list, workspace name, and personal chat lines redacted):**

![Full Workbench Preview](assets/preview-workbench-full.png)

**2. Fixed DSH Bottom Metrics Capsule & Native Context Window Hover Card (`入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>`, colored SVG progress ring, cache hit rate, and turn/session totals):**

![Bottom DSH Capsule and Hover Details Card Preview](assets/preview-bottom-pill.png)

---

## Core Enhancements and Design Rationale

Built strictly in Chuanban's persistent user layer (`user/config.json`, `user/custom.css`, `user/custom.js`), the suite targets high-refresh compositor overhead, client release drift, and long-session navigation:

1. **High-Refresh GPU Offload & Snow Overlay Fix ([`assets/theme-user-custom.css`](assets/theme-user-custom.css))**
   - Disables 12× `[data-agent-state-dot]` / `agentStateDot` idle pulses, `.shimmer-text-mask/.shimmer-text-content/.shimmer-text-track` mask repaints, per-word streaming `span[style*="fade-in"]` animations, decorative `.animate-pulse/.animate-ping/.animate-bounce`, and full-surface `[class*="backdrop-blur"]` while preserving hover and click feedback.
   - Keeps Antigravity `2.38.0+` `[data-testid="holiday-snow-overlay"]` / `holiday-frost-overlay` transparent with aligned `.surface-composer-card` corners so the composer is never obscured.

2. **Fixed DSH Bottom Metrics Capsule for `v6.3.2–v6.4.0+` ([`assets/theme-user-custom.js`](assets/theme-user-custom.js))**
   - Event-driven wrapper around `window.__ag_render_metrics` (zero extra polling timers, cleaned up via `ctx.onCleanup`), parsing both `inlineHtml` and `tooltipHtml` to render `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` alongside Chuanban's native `<svg class="ag-ctx-ring">` and hover breakdown card, while passing `compact` mode through unmodified.

3. **Zero-DOM Workbench Helpers ([`assets/theme-user-custom.js`](assets/theme-user-custom.js))**
   - `Alt+↑` / `Alt+↓` user-turn navigation (non-editable focus only) and manual fold/unfold bars on completed `>= 48`-line code blocks (skipped during streaming).
   - Native `CSS.highlights` bare URL and local path highlighting without inserting extra DOM nodes; `Ctrl/Cmd+Click` opens bare URLs or copies local paths.
   - Appends contextual items (`@reference` insert, bare URL open/copy, compact `/compact` `/plan` `/grill-me` `/learn` `/goal` chips, turn jump) inside Chuanban's native `#ag-custom-context-menu` without intercepting right-click events.

4. **Idempotent Setup, Windows Font Fix, and Maintenance Utilities ([`scripts/setup.mjs`](scripts/setup.mjs))**
   - Adapts [`assets/theme-user-config.json`](assets/theme-user-config.json) with localization (`2.43.0+` native `chrome.i18n` bridge + `4,613`-key fallback), `http://` + `https://` loopback origins, `perfShield`, `cjkTildeFix`, native compact context menu, and monochrome sidebar icons while preserving user-selected `preset`, `darkPreset`, and `metricsMode` across upgrades.
   - Automatically detects and replaces Windows' heavy `791 MB` `Sarasa-SuperTTC.ttc` with split `SarasaUiSC-*.ttf` fonts; bundles optional reversible utilities for Go `language_server` memory capping ([`scripts/go-mem-limit.mjs`](scripts/go-mem-limit.mjs)) and move-only storage auditing ([`scripts/storage-maintenance.mjs`](scripts/storage-maintenance.mjs)).

---

## Measured Performance and Scope

Before/after profiling results for [`assets/theme-user-custom.css`](assets/theme-user-custom.css) measured on Windows 11 (high-refresh display) with the 14-case closed-loop benchmark on `Antigravity 2.34.0`:

| Metric | Before | After (Measured) | Delta |
| --- | --- | --- | --- |
| Active GPU animations (6s window) | `131` | **`0`** | `-100%` |
| `RecalcStyle` time (6s window) | `221–371 ms` | **`14 ms`** | `-94% to -96%` |
| `AG-GPU` process CPU usage | `32.6%` | **`2.3%`** | `-92.9%` |
| Frame pacing | Periodic scroll/switch hitches | **`125 FPS`** (`max=10.1 ms`, `jank33=0`) | Zero 33ms jank frames |

*Scope note: GPU animation, `RecalcStyle`, and FPS traces were collected on `Antigravity 2.34.0`. On `Antigravity 2.43.1` + Chuanban `v6.4.0`, functional, single-daemon, CDP injection, and zero-error live regression checks passed without re-running the 14-case GPU trace suite.*

---

## Quick Start

Prerequisites: **Node.js `>= 22.0.0`** and **Git**.

### One-Sentence Prompt for AI Agents

> Clone (or pull latest `main` of) `https://github.com/jyxu0621/antigravity-chuanban-plus` into `~/.gemini/config/skills/antigravity-chuanban-context-suite`, read `SKILL.md` and `README.en.md`, and run `node scripts/setup.mjs` followed by `node scripts/verify.mjs` to deploy and verify the Chuanban `v6.4.0` enhancement suite (stay in pure CDP mode, do not modify `app.asar`, and do not force-kill Antigravity).

### Manual Install or Upgrade

**Windows (PowerShell):**

```powershell
# Fresh install
git clone https://github.com/jyxu0621/antigravity-chuanban-plus.git "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"
cd "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"

# Upgrade existing clone
git pull --ff-only origin main

# Optional: preview resolved paths without modifying files
node scripts/setup.mjs --dry-run

# Install or upgrade and verify
node scripts/setup.mjs
```

**macOS / Linux:**

```bash
git clone https://github.com/jyxu0621/antigravity-chuanban-plus.git ~/.gemini/config/skills/antigravity-chuanban-context-suite
cd ~/.gemini/config/skills/antigravity-chuanban-context-suite
node scripts/setup.mjs
```

### Common Flags

| Flag | Purpose |
| --- | --- |
| `--dry-run` | Print resolved paths without changing any files |
| `--fonts-from <dir>` | Pass downloaded Chuanban font folder ([Google Drive](https://drive.google.com/drive/folders/1NX92SgVUqtSjWg6bt6sIJXy-cn7J_boC)); auto-adds `--retire-super-ttc` on Windows when split `SarasaUiSC-*.ttf` files are present |
| `--retire-super-ttc` / `--skip-super-ttc-fix` | Explicitly retire or skip replacing Windows `791 MB` `Sarasa-SuperTTC.ttc` with split TTFs |
| `--go-mem-limit <val\|off>` | Set or unset user-level `GOMEMLIMIT` (`1536MiB`/`2GiB`/`2500MiB`/`3GiB`/`4GiB`/`off`) to softly cap Go `language_server` memory |
| `--theme-repo-dir <dir>` | Custom clone path for upstream Chuanban theme repo (default: `~/.gemini/antigravity/chuanban-theme-repo`) |
| `--skip-verify` | Skip final `verify.mjs` execution |

---

## Verification, Limitations, and Rollback

### Verification

```bash
# Full check (static config, clean official app.asar, single daemon, live CDP DOM/CSS/bottom pill)
node scripts/verify.mjs

# Static and daemon check only (when Antigravity is closed)
node scripts/verify.mjs --skip-cdp

# Optional maintenance utilities (read-only / reversible)
node scripts/go-mem-limit.mjs --status
node scripts/storage-maintenance.mjs --status
```

Passing criteria: `ok: true`, `cleanOfficialAsar: true`, non-empty `daemons.themeDaemonPids`, `daemons.legacyDaemonPids: []`, `cdp.state.dshBottomPillHooked: true`, `cdp.state.workbenchEnhancerHooked: true`, and `remediations: []`.

### Limitations

1. **One manual relaunch if CDP was not enabled**: If Antigravity was already running without `--remote-debugging-port`, `setup.mjs` will not force-kill the host process; quit and relaunch once from the updated shortcut, then run `node scripts/verify.mjs`.
2. **Client DOM coupling**: The bottom capsule parser and snow-overlay fix track Antigravity 2.x and Chuanban `v6.3.x` DOM hooks; major upstream UI refactors require pulling a matching update.

### Rollback

Overwritten user files are backed up under `~/.gemini/antigravity/theme-patch/user/backups/chuanban-plus/`. Stopping Chuanban's daemon and running Chuanban's uninstall command restores stock Antigravity UI on reload or restart; official `app.asar` remains untouched.

---

## Repository Layout

```text
antigravity-chuanban-plus/
├── .gitattributes                # Enforces LF line endings and binary PNGs
├── SKILL.md                      # Antigravity skill definition and execution rules
├── README.md                     # Chinese documentation
├── README.en.md                  # English documentation
├── assets/
│   ├── preview-workbench-full.png  # Workbench preview (redacted)
│   ├── preview-bottom-pill.png     # Fixed DSH bottom metrics capsule & hover card preview
│   ├── theme-user-config.json      # Adapted Chuanban v6.4.0 user/config.json
│   ├── theme-user-custom.css       # High-refresh GPU offload & snow-overlay fix CSS
│   └── theme-user-custom.js        # DSH bottom capsule & zero-DOM workbench helpers
└── scripts/
    ├── setup.mjs                 # Cross-platform idempotent installer
    ├── verify.mjs                # Static, daemon, and live CDP verification
    ├── go-mem-limit.mjs          # Optional user-level GOMEMLIMIT helper
    └── storage-maintenance.mjs   # Read-only storage audit & move-only lossless archiver
```
