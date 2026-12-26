---
name: antigravity-chuanban-context-suite
description: Deploy, adapt, and verify Antigravity Chuanban Plus on Windows, macOS, or Linux — a Claude warm-paper UI and performance optimization suite for Google Antigravity 2.x (verified on 2.43.1) running on a single-daemon pure CDP architecture without modifying app.asar: Chuanban theme patch v6.4.0 (two-tier decoupled Advanced vs Base theme engine, native chrome.i18n agy.locale bridge with zero-CPU DOM observer suspension & 4,613-key fallback, optional read-only community plugin update check, zero :has() CSS, built-in xterm typography sync, detached Win32 external editor launch, native zero-CDP Token Analytics sidebar plugin & Usage page card, perfShield, cjkTildeFix, native compact context menu), high-refresh GPU animation-offload user/custom.css + holiday-snow-overlay fix, fixed DSH bottom metrics capsule (v6.3.2–v6.4.0+ inlineHtml+tooltipHtml parser with native SVG ring), zero-DOM workbench helpers (Alt+↑/↓ turn jump, >=48-line code fold, CSS.highlights bare links/paths, Chuanban right-click menu chips), Windows Sarasa-SuperTTC auto-replacement, and optional GOMEMLIMIT & move-only storage archiver. Use when setting up a new machine, cloning this skill from GitHub, upgrading an existing installation, re-applying after Antigravity updates, or troubleshooting bottom DSH pill, GPU lag, blank snow-overlay composer, or i18n.
---

# Antigravity Chuanban Plus

This skill automates installation, upgrade, and verification of **Antigravity Chuanban Plus** on **Antigravity Desktop 2.x** (`2.43.1` verified) through a single-daemon pure CDP architecture without modifying official `app.asar`.

## What It Deploys

1. **Upstream Chuanban Theme Patch** (`https://github.com/Anarcadia/chuanban-antigravity-theme-patch`, `v6.4.0`)
   - Installs Chuanban's two-tier decoupled theme engine (auto-cleaning legacy `chuanban-antigravity-themes`), native `chrome.i18n` bridge + 4,613-key desktop localization engine, native zero-CDP `Token Analytics` sidebar plugin & `Usage` page card, native compact right-click menu, `perfShield`, `cjkTildeFix`, and `AntigravityThemeDaemon`.
   - Adapts `~/.gemini/antigravity/theme-patch/user/config.json` from [`assets/theme-user-config.json`](assets/theme-user-config.json) (preserving user-selected `preset`, `darkPreset`, `installedLocale`, `tokenIconStyle`, `metricsMode`, `quotaBar`, and `metricsOfficialBtn` across upgrades) with both `http://` and `https://` `127.0.0.1`/`localhost` origins.
   - On Windows, automatically detects and replaces `791 MB` `Sarasa-SuperTTC.ttc` with split `SarasaUiSC-*.ttf` fonts.

2. **GPU Offload CSS & Snow Overlay Fix** ([`assets/theme-user-custom.css`](assets/theme-user-custom.css))
   - Disables continuous 120–144Hz GPU-composited idle animations (`[data-agent-state-dot]` / `agentStateDot`, `.shimmer-text-mask/.shimmer-text-content/.shimmer-text-track`, per-word streaming `span[style*="fade-in"]`, `.animate-pulse/.animate-ping/.animate-bounce`, and full-surface `[class*="backdrop-blur"]`) while preserving interactive hover/click transitions.
   - Keeps Antigravity `2.38.0+` `[data-testid="holiday-snow-overlay"]` / `holiday-frost-overlay` transparent with aligned `.surface-composer-card` corners.

3. **DSH Bottom Metrics Capsule & Zero-DOM Workbench Helpers** ([`assets/theme-user-custom.js`](assets/theme-user-custom.js))
   - Event-driven wrapper around `window.__ag_render_metrics` (`DSH_FORMAT_VER = 2`, adapted for Chuanban `v6.3.2–v6.4.0+` `inlineHtml` + `tooltipHtml`), rendering `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` alongside Chuanban's native `<svg class="ag-ctx-ring">` and hover card, with clean `compact` mode passthrough.
   - Zero-`innerHTML`, zero-polling workbench helpers: `Alt+↑`/`Alt+↓` turn jump, manual fold/unfold bars on completed `>= 48`-line code blocks, native `CSS.highlights` bare URL/local path highlighting (`Ctrl/Cmd+Click` opens URL or copies local path), and contextual rows appended into Chuanban's `#ag-custom-context-menu` (`@reference`, bare URL open/copy, `/compact` `/plan` `/grill-me` `/learn` `/goal` chips, turn jump).

## Prerequisites

- **Node.js `>= 22.0.0`** and **Git**.
- **Antigravity Desktop** installed. Do not force-kill the running Antigravity host process from inside an active session; if CDP is not enabled yet after first setup, ask the user to quit and relaunch Antigravity once via the updated shortcut.

## Workflow

### 1. Dry-Run Path Check

```bash
node scripts/setup.mjs --dry-run
```

### 2. Idempotent Setup / Upgrade

```bash
node scripts/setup.mjs
```

Optional flags:

| Flag | Purpose |
| --- | --- |
| `--theme-repo-dir <dir>` | Custom path for `chuanban-antigravity-theme-patch` (default: `~/.gemini/antigravity/chuanban-theme-repo`) |
| `--fonts-from <dir>` | Folder containing Chuanban fonts (`install-fonts --from`, auto-adds `--retire-super-ttc` on Windows for split `SarasaUiSC-*.ttf`) |
| `--retire-super-ttc` / `--skip-super-ttc-fix` | Explicitly retire or skip replacing Windows `Sarasa-SuperTTC.ttc` |
| `--go-mem-limit <val\|off>` | Configure/unset user-level `GOMEMLIMIT` (`1536MiB`/`2GiB`/`2500MiB`/`3GiB`/`4GiB`/`off`) |
| `--skip-verify` | Skip running `verify.mjs` after setup |

### 3. Live Verification

```bash
node scripts/verify.mjs
node scripts/verify.mjs --skip-cdp
node scripts/go-mem-limit.mjs --status
node scripts/storage-maintenance.mjs --status
```

Passing fields in `verify.mjs`:
- `ok: true` and `remediations: []`
- `cleanOfficialAsar !== false`
- `themeConfigAdapted: true`, `themeCustomJsExists: true`, `themeCustomCssExists: true`
- On Windows: `windowsFonts.superTtcActive === false`
- Non-empty `daemons.themeDaemonPids` and empty `daemons.legacyDaemonPids: []`
- When CDP window is open: `chuanbanVersion` present, `chuanbanI18nReady === true` (`dom-observer` or `native-i18n-suspended`), `chuanbanTokenAnalyticsReady === true`, `snowOverlayTransparent !== false`, `chuanbanGpuCssApplied === true`, `dshBottomPillHooked === true`, `workbenchEnhancerHooked === true`, `legacyI18nBooted === false`.

## Rollback

Overwritten user files are backed up under `~/.gemini/antigravity/theme-patch/user/backups/chuanban-plus/`. Stopping `AntigravityThemeDaemon` and running Chuanban's `uninstall` command restores stock Antigravity UI on reload or restart; official `app.asar` stays untouched.
