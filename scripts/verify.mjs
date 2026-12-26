#!/usr/bin/env node
/**
 * Standalone verification script for Antigravity Chuanban Plus.
 * Checks installed user config/assets, official app.asar cleanliness, Windows font
 * status, GOMEMLIMIT, single Chuanban daemon state, and live Antigravity CDP DOM/CSS/pill.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execSync, spawnSync } from 'node:child_process';
import { getGoMemLimitStatus } from './go-mem-limit.mjs';

const SKIP_CDP = process.argv.includes('--skip-cdp');
const ALLOW_SUPER_TTC = process.argv.includes('--allow-super-ttc');

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return Boolean(err && err.code === 'EPERM');
  }
}

function findOfficialAsarPath() {
  const home = os.homedir();
  const candidates =
    process.platform === 'win32'
      ? [
          path.join(process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local'), 'Programs', 'antigravity', 'resources', 'app.asar'),
          path.join(process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local'), 'Programs', 'Antigravity', 'resources', 'app.asar')
        ]
      : process.platform === 'darwin'
      ? ['/Applications/Antigravity.app/Contents/Resources/app.asar']
      : ['/usr/share/antigravity/resources/app.asar', '/opt/Antigravity/resources/app.asar'];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function readFallbackThemeDaemonPids() {
  const pids = new Set();
  try {
    for (const f of fs.readdirSync(os.tmpdir())) {
      if (!/^ag-theme-daemon-.*\.pid$/i.test(f)) continue;
      const raw = fs.readFileSync(path.join(os.tmpdir(), f), 'utf8').trim().split(/\r?\n/)[0];
      const pid = Number.parseInt(raw, 10);
      if (isPidAlive(pid)) pids.add(pid);
    }
  } catch {}
  return Array.from(pids);
}

function checkDaemons() {
  if (process.platform === 'win32') {
    const res = spawnSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-Command',
        "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Select-Object ProcessId,CommandLine | ConvertTo-Json -Compress"
      ],
      { encoding: 'utf8', windowsHide: true, timeout: 10000 }
    );
    let list = [];
    try {
      const parsed = JSON.parse(String(res.stdout || '[]'));
      list = Array.isArray(parsed) ? parsed : [parsed];
    } catch {}
    const findProc = (needle) =>
      list
        .filter((p) => {
          const cmd = String(p?.CommandLine || '');
          return cmd.includes(needle) && !cmd.includes('verify.mjs') && !cmd.includes('setup.mjs');
        })
        .map((p) => p.ProcessId);
    const themeDaemonPids = findProc('antigravity-font-daemon');
    const legacyDaemonPids = findProc('antigravity-patch-guardian');
    return {
      themeDaemonPids: themeDaemonPids.length > 0 ? themeDaemonPids : readFallbackThemeDaemonPids(),
      legacyDaemonPids
    };
  }
  try {
    const ps = execSync('ps -ax -o pid=,command=', { encoding: 'utf8' });
    const lines = ps.split(/\r?\n/);
    const findProc = (needle) =>
      lines
        .filter((l) => l.includes(needle) && !l.includes('verify.mjs') && !l.includes('setup.mjs'))
        .map((l) => Number.parseInt(l.trim().split(/\s+/)[0], 10))
        .filter(Number.isFinite);
    const themeDaemonPids = findProc('antigravity-font-daemon');
    return {
      themeDaemonPids: themeDaemonPids.length > 0 ? themeDaemonPids : readFallbackThemeDaemonPids(),
      legacyDaemonPids: findProc('antigravity-patch-guardian')
    };
  } catch {
    return { themeDaemonPids: readFallbackThemeDaemonPids(), legacyDaemonPids: [] };
  }
}

function resolveCdpCandidates() {
  const home = os.homedir();
  const dirs =
    process.platform === 'win32'
      ? [
          path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), 'Antigravity'),
          path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), 'Antigravity - Insiders')
        ]
      : process.platform === 'darwin'
      ? [
          path.join(home, 'Library', 'Application Support', 'Antigravity'),
          path.join(home, 'Library', 'Application Support', 'Antigravity - Insiders')
        ]
      : [
          path.join(process.env.XDG_CONFIG_HOME || path.join(home, '.config'), 'Antigravity'),
          path.join(process.env.XDG_CONFIG_HOME || path.join(home, '.config'), 'Antigravity - Insiders')
        ];

  const ports = new Set();
  for (const dir of dirs) {
    const pf = path.join(dir, 'DevToolsActivePort');
    try {
      if (fs.existsSync(pf)) {
        const port = Number.parseInt(fs.readFileSync(pf, 'utf8').trim().split(/\r?\n/)[0], 10);
        if (Number.isFinite(port) && port > 0) ports.add(port);
      }
    } catch {}
  }
  ports.add(9222);
  ports.add(9223);
  return Array.from(ports);
}

function fetchJson(url) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: 1500 }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch { resolve(null); }
      });
    });
    req.on('error', () => resolve(null));
    req.on('timeout', () => { req.destroy(); resolve(null); });
  });
}

function probeWindowsFonts(home) {
  if (process.platform !== 'win32') return null;
  const themeInstall = path.join(home, '.gemini', 'antigravity', 'chuanban-theme-repo', 'install.mjs');
  if (!fs.existsSync(themeInstall)) return null;
  try {
    const res = spawnSync(process.execPath, [themeInstall, 'doctor', '--channel', 'auto', '--json'], {
      cwd: path.dirname(themeInstall),
      encoding: 'utf8',
      windowsHide: true,
      timeout: 18000
    });
    if (res.status !== 0 && !res.stdout) return null;
    const parsed = JSON.parse(String(res.stdout || '{}'));
    const fonts = parsed.fonts || {};
    return {
      allRequiredInstalled: fonts.allRequiredInstalled ?? null,
      sarasaSplitScInstalled: Boolean(fonts.sarasaSplitScInstalled),
      superTtcActive: Boolean(fonts.superTtcActive),
      orphanSuperTtcPendingReboot: Boolean(fonts.orphanSuperTtcPendingReboot),
      superTtcWarning: fonts.superTtcWarning || null,
      unregisteredWarning: fonts.unregisteredWarning || null
    };
  } catch {
    return null;
  }
}

async function inspectLiveCdp() {
  for (const port of resolveCdpCandidates()) {
    const targets = await fetchJson(`http://127.0.0.1:${port}/json/list`);
    if (!Array.isArray(targets)) continue;
    const loopbackPages = targets.filter(
      (t) =>
        t?.type === 'page' &&
        t.webSocketDebuggerUrl &&
        /^https?:\/\/(?:127\.0\.0\.1|localhost):\d+\//i.test(String(t.url || '')) &&
        !String(t.title || '').includes('Launchpad')
    );
    const workbench =
      loopbackPages.find(
        (t) =>
          /\bAntigravity\b/i.test(String(t.title || '')) ||
          /^https?:\/\/(?:127\.0\.0\.1|localhost):\d+\/(?:c\/[0-9a-f-]{8,}|$|\?)/i.test(String(t.url || ''))
      ) || loopbackPages[0];
    if (!workbench) continue;

    const ws = new WebSocket(workbench.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });

    const evalCdp = (expression) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          ws.removeEventListener('message', handler);
          reject(new Error('CDP evaluation timed out'));
        }, 12000);
        const handler = (ev) => {
          const msg = JSON.parse(String(ev.data));
          if (msg.id !== 1) return;
          clearTimeout(timer);
          ws.removeEventListener('message', handler);
          resolve(msg.result?.result?.value ?? null);
        };
        ws.addEventListener('message', handler);
        ws.send(
          JSON.stringify({
            id: 1,
            method: 'Runtime.evaluate',
            params: { expression, awaitPromise: true, returnByValue: true }
          })
        );
      });

    try {
      const state = await evalCdp(`(() => ({
        targetId: ${JSON.stringify(workbench.id)},
        origin: location.origin,
        chuanbanVersion: window.__ag_patch_version || null,
        chuanbanI18nObserver: Boolean(window.__ag_i18n_observer),
        chuanbanI18nMode:
          window.__ag_i18n_dom_scanning_active === false
            ? 'native-i18n-suspended'
            : window.__ag_i18n_observer
              ? 'dom-observer'
              : typeof window.__ag_apply_i18n_dom_state === 'function'
                ? 'native-i18n-suspended'
                : 'inactive',
        chuanbanI18nReady: Boolean(
          window.__ag_i18n_observer || typeof window.__ag_apply_i18n_dom_state === 'function'
        ),
        chuanbanTokenAnalyticsReady:
          typeof window.__ag_open_token_analytics_sidecar === 'function' ||
          typeof window.__ag_on_token_analytics === 'function',
        snowOverlayTransparent: (() => {
          const ov = document.querySelector('[data-testid="holiday-snow-overlay"]');
          if (!ov) return true;
          const bg = getComputedStyle(ov).backgroundColor;
          return bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent';
        })(),
        chuanbanGpuCssApplied: Array.from(document.querySelectorAll('style')).some((s) =>
          String(s.textContent || '').includes('agentStateDot')
        ),
        dshBottomPillHooked: Boolean(
          typeof window.__ag_render_metrics === 'function' &&
            (window.__ag_last_metrics?.__agDshFormatted === 2 ||
              String(window.__ag_render_metrics).includes('transformPayloadForBottom'))
        ),
        bottomPillText: (document.getElementById('ag-live-metrics-pill')?.textContent || '').trim() || null,
        workbenchEnhancerHooked:
          typeof window.__agSuiteWorkbenchCleanup === 'function' ||
          Boolean(document.getElementById('ag-prism-overlay-portal') || document.querySelector('.ag-cs-ctx-menu')),
        legacyI18nBooted: Boolean(window.__AGY_I18N_BOOTED__)
      }))()`);
      return { found: true, cdpPort: port, state };
    } finally {
      try { ws.close(); } catch {}
    }
  }
  return { found: false, reason: 'Antigravity CDP window not reachable' };
}

async function main() {
  const home = os.homedir();
  const themeConfig = path.join(home, '.gemini', 'antigravity', 'theme-patch', 'user', 'config.json');
  const themeCustomJs = path.join(home, '.gemini', 'antigravity', 'theme-patch', 'user', 'custom.js');
  const themeCustomCss = path.join(home, '.gemini', 'antigravity', 'theme-patch', 'user', 'custom.css');

  let cleanAsar = null;
  const asarPath = findOfficialAsarPath();
  if (asarPath) {
    try {
      cleanAsar = !fs.readFileSync(asarPath).includes('__AGContextMeter');
    } catch {
      cleanAsar = null;
    }
  }

  let themeCfg = null;
  try { themeCfg = JSON.parse(fs.readFileSync(themeConfig, 'utf8')); } catch {}

  const daemons = checkDaemons();
  const windowsFonts = probeWindowsFonts(home);
  const goMemLimit = getGoMemLimitStatus();
  const cdp = SKIP_CDP ? { skipped: true } : await inspectLiveCdp();

  const themeConfigAdapted = Boolean(
    themeCfg &&
      themeCfg.modules?.i18n === true &&
      themeCfg.modules?.metrics === true &&
      themeCfg.modules?.tokenAnalytics !== false &&
      themeCfg.modules?.coldBootHealer !== false &&
      themeCfg.modules?.zoomShortcuts !== false &&
      themeCfg.modules?.cdpAutoRelaunch !== false &&
      themeCfg.modules?.customCss !== false &&
      themeCfg.modules?.customJs !== false
  );

  const superTtcOk = ALLOW_SUPER_TTC || !(windowsFonts && windowsFonts.superTtcActive === true);

  const staticOk = Boolean(
    cleanAsar !== false &&
      themeConfigAdapted &&
      fs.existsSync(themeCustomJs) &&
      fs.existsSync(themeCustomCss) &&
      superTtcOk &&
      daemons.themeDaemonPids.length > 0 &&
      daemons.legacyDaemonPids.length === 0
  );

  const liveOk =
    SKIP_CDP ||
    !cdp.found ||
    Boolean(
      cdp.state?.chuanbanVersion &&
        cdp.state?.chuanbanI18nReady === true &&
        cdp.state?.chuanbanTokenAnalyticsReady === true &&
        cdp.state?.snowOverlayTransparent !== false &&
        cdp.state?.chuanbanGpuCssApplied === true &&
        cdp.state?.dshBottomPillHooked === true &&
        cdp.state?.workbenchEnhancerHooked === true &&
        cdp.state?.legacyI18nBooted === false
    );

  const remediations = [];
  if (daemons.legacyDaemonPids.length > 0) {
    remediations.push('Legacy secondary daemon still running; run `node scripts/setup.mjs` to remove it.');
  }
  if (!superTtcOk) {
    remediations.push(
      'Active 791MB Sarasa-SuperTTC.ttc detected on Windows; run `node scripts/setup.mjs` to replace it with split TTFs.'
    );
  }
  if (!SKIP_CDP && cdp.found && cdp.state?.legacyI18nBooted === true) {
    remediations.push('Legacy i18n observer still alive in current window; reload once (Ctrl+Shift+R) or restart Antigravity.');
  }

  const report = {
    ok: staticOk && liveOk,
    cleanOfficialAsar: cleanAsar,
    themeConfigAdapted,
    themeCustomJsExists: fs.existsSync(themeCustomJs),
    themeCustomCssExists: fs.existsSync(themeCustomCss),
    windowsFonts,
    goMemLimit,
    daemons,
    cdp,
    remediations
  };

  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
