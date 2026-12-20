#!/usr/bin/env node
/**
 * Cross-platform idempotent installer for Antigravity Chuanban Plus.
 * Installs/updates Chuanban Theme Patch (pure CDP, zero app.asar modification),
 * syncs high-refresh GPU offload CSS + fixed DSH bottom metrics capsule + zero-DOM
 * workbench helpers, retires any legacy secondary daemon on upgrade, configures
 * optional GOMEMLIMIT, and verifies the live Antigravity workbench.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import { execSync, spawnSync } from 'node:child_process';
import { getGoMemLimitStatus, setGoMemLimit, unsetGoMemLimit } from './go-mem-limit.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');

const UPSTREAM_THEME_REPO = 'https://github.com/Anarcadia/chuanban-antigravity-theme-patch.git';
const WINDOWS_SARASA_SPLIT_ZIP_URL =
  'https://drive.usercontent.google.com/download?id=1iVVvZXtwUcDiHy42tJ25X6N-JlOf3l7A&export=download&confirm=t';
const WINDOWS_SARASA_SPLIT_SHARE_URL =
  'https://drive.google.com/file/d/1iVVvZXtwUcDiHy42tJ25X6N-JlOf3l7A/view?usp=sharing';

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length && !process.argv[idx + 1].startsWith('--')) {
    return process.argv[idx + 1];
  }
  return fallback;
}

const SKIP_VERIFY = process.argv.includes('--skip-verify');
const SKIP_SUPER_TTC_FIX = process.argv.includes('--skip-super-ttc-fix');
const RETIRE_SUPER_TTC = process.argv.includes('--retire-super-ttc');
const DRY_RUN = process.argv.includes('--dry-run');
const FONTS_FROM = getArg('--fonts-from', null);
const GO_MEM_LIMIT = getArg('--go-mem-limit', null);

function resolveBackupDir() {
  return path.join(os.homedir(), '.gemini', 'antigravity', 'theme-patch', 'user', 'backups', 'chuanban-plus');
}

function resolveLegacyStateDir() {
  const home = os.homedir();
  const base =
    process.platform === 'win32'
      ? process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local')
      : process.platform === 'darwin'
      ? path.join(home, 'Library', 'Application Support')
      : process.env.XDG_STATE_HOME || path.join(home, '.local', 'state');
  return path.join(base, 'AntigravityContextMeter');
}

function runChecked(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    stdio: opts.stdio || 'inherit',
    cwd: opts.cwd,
    encoding: 'utf8',
    windowsHide: true
  });
  if (res.status !== 0) {
    throw new Error(`Command failed (${res.status}): ${cmd} ${args.join(' ')}\n${res.stderr || ''}`);
  }
  return res;
}

function backupIfDifferent(targetPath, nextContentBuffer, backupDir) {
  if (!fs.existsSync(targetPath)) return;
  const existing = fs.readFileSync(targetPath);
  if (Buffer.compare(existing, nextContentBuffer) === 0) return;
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = path.join(backupDir, `${path.basename(targetPath)}.bak.${stamp}`);
  fs.copyFileSync(targetPath, dest);
}

function sleepSync(ms) {
  try {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  } catch {}
}

function xmlEsc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function registerWindowsLogonVbsTask(taskName, vbsPath, regRunName) {
  let userAuthor =
    (process.env.USERDOMAIN ? `${process.env.USERDOMAIN}\\` : '') + (process.env.USERNAME || os.userInfo().username);
  let userSid = '';
  try {
    const whoRes = spawnSync('whoami', ['/user', '/fo', 'csv', '/nh'], {
      encoding: 'utf8',
      windowsHide: true,
      timeout: 3000
    });
    if (whoRes.status === 0) {
      const m = String(whoRes.stdout || '').trim().match(/^"([^"]+)","(S-1-[^"]+)"/);
      if (m) {
        userAuthor = m[1];
        userSid = m[2];
      }
    }
  } catch {}

  const principalId = userSid || userAuthor;
  const sddl = `D:(A;;FA;;;BA)(A;;FA;;;SY)(A;;FA;;;IU)${userSid ? `(A;;FA;;;${userSid})` : ''}S:(ML;;NW;;;ME)`;
  const taskXml = [
    '\uFEFF<?xml version="1.0" encoding="UTF-16"?>',
    '<Task version="1.3" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">',
    '  <RegistrationInfo>',
    `    <Author>${xmlEsc(userAuthor)}</Author>`,
    `    <URI>\\${xmlEsc(taskName)}</URI>`,
    `    <SecurityDescriptor>${xmlEsc(sddl)}</SecurityDescriptor>`,
    '  </RegistrationInfo>',
    '  <Principals>',
    '    <Principal id="Author">',
    `      <UserId>${xmlEsc(principalId)}</UserId>`,
    '      <LogonType>InteractiveToken</LogonType>',
    '      <RunLevel>LeastPrivilege</RunLevel>',
    '    </Principal>',
    '  </Principals>',
    '  <Settings>',
    '    <MultipleInstancesPolicy>Parallel</MultipleInstancesPolicy>',
    '    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>',
    '    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>',
    '    <ExecutionTimeLimit>PT0S</ExecutionTimeLimit>',
    '    <IdleSettings>',
    '      <StopOnIdleEnd>false</StopOnIdleEnd>',
    '      <RestartOnIdle>false</RestartOnIdle>',
    '    </IdleSettings>',
    '    <Enabled>true</Enabled>',
    '    <UseUnifiedSchedulingEngine>true</UseUnifiedSchedulingEngine>',
    '  </Settings>',
    '  <Triggers>',
    '    <LogonTrigger>',
    '      <Enabled>true</Enabled>',
    `      <UserId>${xmlEsc(principalId)}</UserId>`,
    '    </LogonTrigger>',
    '  </Triggers>',
    '  <Actions Context="Author">',
    '    <Exec>',
    '      <Command>wscript.exe</Command>',
    `      <Arguments>//B //NoLogo &quot;${xmlEsc(vbsPath)}&quot;</Arguments>`,
    '    </Exec>',
    '  </Actions>',
    '</Task>',
    ''
  ].join('\r\n');

  const tmpXmlPath = path.join(os.tmpdir(), `ag-suite-task-${taskName}-${process.pid}.xml`);
  let created = false;
  let lastReason = '';
  try {
    fs.writeFileSync(tmpXmlPath, taskXml, 'utf16le');
    const createRes = spawnSync('schtasks', ['/Create', '/TN', taskName, '/XML', tmpXmlPath, '/F'], {
      encoding: 'utf8',
      windowsHide: true,
      timeout: 8000
    });
    if (createRes.status === 0) {
      created = true;
    } else {
      lastReason = String(createRes.stderr || createRes.stdout || `schtasks create exit ${createRes.status}`).trim();
    }
  } catch (e) {
    lastReason = e?.message || String(e);
  } finally {
    try {
      if (fs.existsSync(tmpXmlPath)) fs.unlinkSync(tmpXmlPath);
    } catch {}
  }

  if (!created) return { ok: false, reason: lastReason || 'schtasks XML registration failed' };

  if (regRunName) {
    try {
      spawnSync(
        'reg',
        ['delete', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', '/v', regRunName, '/f'],
        { stdio: 'ignore', windowsHide: true }
      );
    } catch {}
  }

  const runRes = spawnSync('schtasks', ['/Run', '/TN', taskName], {
    encoding: 'utf8',
    windowsHide: true,
    timeout: 6000
  });
  return {
    ok: runRes.status === 0,
    reason: String(runRes.stderr || runRes.stdout || `schtasks run exit ${runRes.status}`).trim()
  };
}

function hasSplitSarasaTtfInDir(dirPath) {
  try {
    const stack = [dirPath];
    while (stack.length > 0) {
      const cur = stack.pop();
      for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          stack.push(path.join(cur, entry.name));
        } else if (/^SarasaUiSC-.*\.ttf$/i.test(entry.name)) {
          return true;
        }
      }
    }
  } catch {}
  return false;
}

function autoReplaceWindowsSuperTtc(themeRepoDir, themeInstall) {
  const workDir = path.join(os.tmpdir(), `ag-sarasa-split-${process.pid}-${Date.now()}`);
  const zipPath = path.join(workDir, 'Windows-Sarasa-Split-SC-TTF-v1.0.43.zip');
  const extractDir = path.join(workDir, 'extracted');
  fs.mkdirSync(extractDir, { recursive: true });
  try {
    console.log(
      '      [Windows Font Fix] Active 791MB Sarasa-SuperTTC.ttc detected; downloading split Windows-Sarasa-Split-SC-TTF-v1.0.43.zip...'
    );
    const dl = spawnSync(
      'curl.exe',
      ['-fsSL', '--retry', '2', '--connect-timeout', '15', '--max-time', '240', '-o', zipPath, WINDOWS_SARASA_SPLIT_ZIP_URL],
      { encoding: 'utf8', windowsHide: true }
    );
    if (dl.status !== 0 || !fs.existsSync(zipPath)) {
      throw new Error(`curl download failed (${dl.status}): ${(dl.stderr || '').trim()}`);
    }
    const stat = fs.statSync(zipPath);
    const headBuf = Buffer.alloc(4);
    const fd = fs.openSync(zipPath, 'r');
    try {
      fs.readSync(fd, headBuf, 0, 4, 0);
    } finally {
      fs.closeSync(fd);
    }
    if (stat.size < 50 * 1024 * 1024 || headBuf[0] !== 0x50 || headBuf[1] !== 0x4b) {
      throw new Error(`Downloaded payload is not a valid split-TTF zip (${stat.size} bytes)`);
    }

    let extracted = false;
    const tarRes = spawnSync('tar.exe', ['-xf', zipPath, '-C', extractDir], { encoding: 'utf8', windowsHide: true });
    if (tarRes.status === 0 && hasSplitSarasaTtfInDir(extractDir)) {
      extracted = true;
    } else {
      const psRes = spawnSync(
        'powershell.exe',
        [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${extractDir.replace(/'/g, "''")}' -Force`
        ],
        { encoding: 'utf8', windowsHide: true }
      );
      extracted = psRes.status === 0 && hasSplitSarasaTtfInDir(extractDir);
    }
    if (!extracted) {
      throw new Error('Failed to extract SarasaUiSC-*.ttf from downloaded archive');
    }

    runChecked(
      process.execPath,
      [themeInstall, 'install-fonts', '--from', extractDir, '--retire-super-ttc'],
      { cwd: themeRepoDir }
    );
    console.log('      [Windows Font Fix] Installed split Sarasa SC TTFs and retired Sarasa-SuperTTC.ttc.');
    return true;
  } catch (err) {
    console.warn(
      `      [WARN] Auto SuperTTC replacement failed (${err?.message || err}).\n` +
        `             Download Windows-Sarasa-Split-SC-TTF-v1.0.43.zip manually from:\n` +
        `             ${WINDOWS_SARASA_SPLIT_SHARE_URL}\n` +
        '             then run: node scripts/setup.mjs --fonts-from <unzipped-dir> --retire-super-ttc'
    );
    return false;
  } finally {
    try {
      fs.rmSync(workDir, { recursive: true, force: true });
    } catch {}
  }
}

function tryChuanbanAutoDownloadFonts(themeRepoDir, themeInstall, { retireSuperTtc = false } = {}) {
  try {
    const srcText = fs.readFileSync(themeInstall, 'utf8');
    if (!srcText.includes('--auto-download')) return false;
  } catch {
    return false;
  }
  const args = [themeInstall, 'install-fonts', '--auto-download'];
  if (process.platform === 'win32' && retireSuperTtc) {
    args.push('--retire-super-ttc');
  }
  console.log(`      [Chuanban Auto-Font] Running: node install.mjs ${args.slice(1).join(' ')}`);
  const res = spawnSync(process.execPath, args, {
    cwd: themeRepoDir,
    stdio: 'inherit',
    windowsHide: true
  });
  return res.status === 0;
}

function mergeChuanbanUserConfig(srcCfgPath, dstCfgPath, preExisting = null) {
  const templateCfg = JSON.parse(fs.readFileSync(srcCfgPath, 'utf8'));
  let existing = preExisting;
  if (!existing) {
    try {
      if (fs.existsSync(dstCfgPath)) {
        existing = JSON.parse(fs.readFileSync(dstCfgPath, 'utf8'));
      }
    } catch {}
  }
  const VALID_LIGHT_PRESETS = new Set(['native', 'morandi', 'absolutely', 'claude-desktop-purewhite', 'vintage-deep', 'meadow']);
  const VALID_DARK_PRESETS = new Set(['onyx', 'claude-warm', 'forest-night']);
  const merged = {
    ...templateCfg,
    ...(existing && typeof existing === 'object' ? existing : {}),
    preset: existing && VALID_LIGHT_PRESETS.has(existing.preset) ? existing.preset : templateCfg.preset,
    darkPreset: existing && VALID_DARK_PRESETS.has(existing.darkPreset) ? existing.darkPreset : templateCfg.darkPreset,
    installedLocale:
      existing && (existing.installedLocale === 'en' || existing.installedLocale === 'zh-CN')
        ? existing.installedLocale
        : templateCfg.installedLocale,
    tokenIconStyle:
      existing && (existing.tokenIconStyle === 'monochrome' || existing.tokenIconStyle === 'color')
        ? existing.tokenIconStyle
        : templateCfg.tokenIconStyle,
    metricsMode:
      existing && (existing.metricsMode === 'full' || existing.metricsMode === 'compact')
        ? existing.metricsMode
        : templateCfg.metricsMode,
    allowedOrigins: Array.from(
      new Set([
        ...(Array.isArray(templateCfg.allowedOrigins) ? templateCfg.allowedOrigins : []),
        ...(Array.isArray(existing?.allowedOrigins) ? existing.allowedOrigins : [])
      ])
    ),
    modules: {
      ...(existing?.modules && typeof existing.modules === 'object' ? existing.modules : {}),
      ...(templateCfg.modules || {}),
      ...(typeof existing?.modules?.quotaBar === 'boolean' ? { quotaBar: existing.modules.quotaBar } : {}),
      ...(typeof existing?.modules?.metricsOfficialBtn === 'boolean'
        ? { metricsOfficialBtn: existing.modules.metricsOfficialBtn }
        : {})
    }
  };
  return Buffer.from(`${JSON.stringify(merged, null, 2)}\n`, 'utf8');
}

function resolveAntigravityCdpPorts() {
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
    try {
      const pf = path.join(dir, 'DevToolsActivePort');
      if (fs.existsSync(pf)) {
        const port = Number.parseInt(fs.readFileSync(pf, 'utf8').trim().split(/\r?\n/)[0], 10);
        if (Number.isFinite(port) && port > 0) ports.add(port);
      }
    } catch {}
  }
  return Array.from(ports);
}

function fetchJsonQuick(url) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: 1200 }, (res) => {
      let d = '';
      res.on('data', (c) => { d += c; });
      res.on('end', () => {
        try { resolve(JSON.parse(d)); } catch { resolve(null); }
      });
    });
    req.on('error', () => resolve(null));
    req.on('timeout', () => { req.destroy(); resolve(null); });
  });
}

async function cleanupLegacySecondaryDaemon() {
  const stateDir = resolveLegacyStateDir();
  const scriptsDir = path.join(os.homedir(), '.gemini', 'antigravity', 'scripts');
  const legacyScript = path.join(scriptsDir, 'antigravity-patch-guardian.mjs');
  const legacyPidFile = path.join(stateDir, 'patch-guardian.pid');

  const candidatePids = new Set();
  try {
    if (fs.existsSync(legacyPidFile)) {
      const p = Number.parseInt(fs.readFileSync(legacyPidFile, 'utf8').trim(), 10);
      if (Number.isInteger(p) && p > 0 && p !== process.pid) candidatePids.add(p);
    }
  } catch {}
  try {
    if (process.platform === 'win32') {
      const scan = spawnSync(
        'powershell.exe',
        [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -match 'antigravity-patch-guardian' -and $_.CommandLine -notmatch '(setup|verify)\\.mjs' } | ForEach-Object { $_.ProcessId }"
        ],
        { encoding: 'utf8', windowsHide: true, timeout: 4000 }
      );
      for (const line of String(scan.stdout || '').split(/\r?\n/)) {
        const p = Number.parseInt(line.trim(), 10);
        if (Number.isInteger(p) && p > 0 && p !== process.pid) candidatePids.add(p);
      }
    } else {
      const scan = spawnSync('ps', ['-ax', '-o', 'pid=,args='], { encoding: 'utf8', timeout: 3000 });
      for (const line of String(scan.stdout || '').split(/\r?\n/)) {
        if (!line.includes('antigravity-patch-guardian') || line.includes('setup.mjs') || line.includes('verify.mjs')) continue;
        const p = Number.parseInt(line.trim().split(/\s+/)[0], 10);
        if (Number.isInteger(p) && p > 0 && p !== process.pid) candidatePids.add(p);
      }
    }
  } catch {}

  for (const oldPid of candidatePids) {
    try {
      process.kill(oldPid, 'SIGTERM');
      const deadline = Date.now() + 1000;
      while (Date.now() < deadline) {
        try {
          process.kill(oldPid, 0);
          sleepSync(80);
        } catch {
          break;
        }
      }
    } catch {}
  }

  for (const f of [
    legacyScript,
    path.join(scriptsDir, 'AntigravityPatchGuardian.vbs'),
    legacyPidFile,
    path.join(stateDir, '.live-session.json'),
    path.join(stateDir, 'patch-guardian.startup.lock'),
    path.join(os.homedir(), '.gemini', 'antigravity', 'theme-patch', 'user', 'suite-mode.json')
  ]) {
    try {
      if (fs.existsSync(f)) fs.unlinkSync(f);
    } catch {}
  }

  if (process.platform === 'win32') {
    spawnSync('schtasks', ['/Delete', '/TN', 'AntigravityPatchGuardian', '/F'], {
      stdio: 'ignore',
      windowsHide: true,
      timeout: 5000
    });
    spawnSync(
      'reg',
      ['delete', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', '/v', 'AntigravityPatchGuardian', '/f'],
      { stdio: 'ignore', windowsHide: true, timeout: 4000 }
    );
  } else if (process.platform === 'darwin') {
    const uid = process.getuid ? process.getuid() : 501;
    const label = 'com.antigravity.contextpatch';
    const plistPath = path.join(os.homedir(), 'Library', 'LaunchAgents', `${label}.plist`);
    try { execSync(`launchctl bootout gui/${uid}/${label} 2>/dev/null || true`); } catch {}
    try { if (fs.existsSync(plistPath)) fs.unlinkSync(plistPath); } catch {}
  } else {
    const unitPath = path.join(os.homedir(), '.config', 'systemd', 'user', 'antigravity-contextpatch.service');
    try { execSync('systemctl --user disable --now antigravity-contextpatch.service 2>/dev/null || true'); } catch {}
    try { if (fs.existsSync(unitPath)) fs.unlinkSync(unitPath); } catch {}
  }

  // Unmount any leftover legacy titlebar widget in already-open Antigravity windows
  for (const port of resolveAntigravityCdpPorts()) {
    const targets = await fetchJsonQuick(`http://127.0.0.1:${port}/json/list`);
    if (!Array.isArray(targets)) continue;
    const pages = targets.filter(
      (t) =>
        t?.type === 'page' &&
        t.webSocketDebuggerUrl &&
        /^https?:\/\/(?:127\.0\.0\.1|localhost):\d+\//i.test(String(t.url || '')) &&
        (/\bAntigravity\b/i.test(String(t.title || '')) || /\/c\/[0-9a-f-]{8,}/i.test(String(t.url || '')))
    );
    for (const page of pages) {
      let ws;
      try {
        ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((res, rej) => {
          const t = setTimeout(() => rej(new Error('ws timeout')), 2500);
          ws.addEventListener('open', () => { clearTimeout(t); res(); }, { once: true });
          ws.addEventListener('error', (e) => { clearTimeout(t); rej(e); }, { once: true });
        });
        await new Promise((resolve) => {
          const t = setTimeout(resolve, 2500);
          const onMsg = (ev) => {
            try {
              const m = JSON.parse(String(ev.data));
              if (m.id === 1) {
                clearTimeout(t);
                ws.removeEventListener('message', onMsg);
                resolve();
              }
            } catch {}
          };
          ws.addEventListener('message', onMsg);
          ws.send(
            JSON.stringify({
              id: 1,
              method: 'Runtime.evaluate',
              params: {
                returnByValue: true,
                expression: `(() => {
                  if (!document.getElementById('ag-context-meter') && !globalThis.__AGContextMeter) return false;
                  try { globalThis.__AGContextMeter?.dispose?.(); } catch {}
                  try {
                    const d = globalThis.__AGContextMeterDisposers;
                    if (d && typeof d[Symbol.iterator] === 'function') {
                      for (const fn of Array.from(d)) { try { fn(); } catch {} }
                      d.clear?.();
                    }
                  } catch {}
                  for (const n of Array.from(document.querySelectorAll('#ag-context-meter'))) {
                    try { n.__agForceDispose?.(); } catch {}
                    try { n.remove(); } catch {}
                  }
                  try { document.getElementById('ag-topbar-host-fix')?.remove(); } catch {}
                  for (const k of ['__AGContextMeter', '__AGContextMeterCore', '__AGContextMeterLive', '__AGContextMeterLoadedSig', '__AGContextMeterBuildSig']) {
                    try { delete globalThis[k]; } catch { try { globalThis[k] = null; } catch {} }
                  }
                  return true;
                })()`
              }
            })
          );
        });
      } catch {} finally {
        try { ws?.close(); } catch {}
      }
    }
  }
}

function installChuanbanTheme(themeRepoDir, backupDir) {
  console.log(`[1/2] Installing & adapting chuanban-antigravity-theme-patch (${themeRepoDir})...`);
  if (!fs.existsSync(path.join(themeRepoDir, '.git'))) {
    fs.mkdirSync(path.dirname(themeRepoDir), { recursive: true });
    runChecked('git', ['clone', UPSTREAM_THEME_REPO, themeRepoDir]);
  } else {
    const pull = spawnSync('git', ['-C', themeRepoDir, 'pull', '--ff-only'], { stdio: 'ignore', windowsHide: true });
    if (pull.status !== 0) {
      console.log('      Using existing local chuanban clone without fast-forward pull.');
    }
  }

  const themeInstall = path.join(themeRepoDir, 'install.mjs');
  if (FONTS_FROM) {
    const resolvedFonts = path.resolve(FONTS_FROM);
    const fontArgs = [themeInstall, 'install-fonts', '--from', resolvedFonts];
    if (process.platform === 'win32' && (RETIRE_SUPER_TTC || hasSplitSarasaTtfInDir(resolvedFonts))) {
      fontArgs.push('--retire-super-ttc');
    }
    runChecked(process.execPath, fontArgs, { cwd: themeRepoDir });
  }

  const docRes = spawnSync(process.execPath, [themeInstall, 'doctor', '--channel', 'auto', '--json'], {
    cwd: themeRepoDir,
    encoding: 'utf8',
    windowsHide: true
  });
  let fontsReady = null;
  let superTtcActive = false;
  let superTtcWarning = null;
  try {
    const parsed = JSON.parse(docRes.stdout || '{}');
    const fonts = parsed.fonts || {};
    fontsReady = parsed.fontsReady ?? fonts.allRequiredInstalled ?? fonts.allReady ?? null;
    superTtcActive = Boolean(parsed.superTtcActive ?? fonts.superTtcActive);
    superTtcWarning = parsed.superTtcWarning || fonts.superTtcWarning || (superTtcActive ? 'Sarasa-SuperTTC.ttc active' : null);
  } catch {}
  if (process.platform === 'win32' && superTtcActive) {
    if (SKIP_SUPER_TTC_FIX) {
      console.warn(
        `      [WARN] Windows Sarasa-SuperTTC detected (${superTtcWarning}).\n` +
          `             Run: node ${JSON.stringify(themeInstall)} install-fonts --auto-download --retire-super-ttc`
      );
    } else {
      const okNative = tryChuanbanAutoDownloadFonts(themeRepoDir, themeInstall, { retireSuperTtc: true });
      if (!okNative) {
        autoReplaceWindowsSuperTtc(themeRepoDir, themeInstall);
      }
    }
  } else if (fontsReady === false && !SKIP_SUPER_TTC_FIX) {
    const okNative = tryChuanbanAutoDownloadFonts(themeRepoDir, themeInstall, { retireSuperTtc: false });
    if (!okNative) {
      console.warn(
        '      [HINT] Chuanban fonts (Anthropic / Sarasa) appear missing on this PC.\n' +
          '             Download from https://drive.google.com/drive/folders/1NX92SgVUqtSjWg6bt6sIJXy-cn7J_boC\n' +
          '             and run: node scripts/setup.mjs --fonts-from <font-folder-or-zip>'
      );
    }
  }

  const userDir = path.join(os.homedir(), '.gemini', 'antigravity', 'theme-patch', 'user');
  const dstCfg = path.join(userDir, 'config.json');
  let preExistingUserCfg = null;
  try {
    if (fs.existsSync(dstCfg)) {
      preExistingUserCfg = JSON.parse(fs.readFileSync(dstCfg, 'utf8'));
    }
  } catch {}

  runChecked(process.execPath, [themeInstall, 'install', '--channel', 'auto'], { cwd: themeRepoDir });

  fs.mkdirSync(userDir, { recursive: true });
  const srcCfg = path.join(SKILL_ROOT, 'assets', 'theme-user-config.json');
  const srcJs = path.join(SKILL_ROOT, 'assets', 'theme-user-custom.js');
  const srcCss = path.join(SKILL_ROOT, 'assets', 'theme-user-custom.css');
  const dstJs = path.join(userDir, 'custom.js');
  const dstCss = path.join(userDir, 'custom.css');

  const mergedCfgBuf = mergeChuanbanUserConfig(srcCfg, dstCfg, preExistingUserCfg);
  backupIfDifferent(dstCfg, mergedCfgBuf, backupDir);
  backupIfDifferent(dstJs, fs.readFileSync(srcJs), backupDir);
  fs.writeFileSync(dstCfg, mergedCfgBuf);
  fs.copyFileSync(srcJs, dstJs);
  if (fs.existsSync(srcCss)) {
    backupIfDifferent(dstCss, fs.readFileSync(srcCss), backupDir);
    fs.copyFileSync(srcCss, dstCss);
  }

  const realThemeDaemon = path.join(os.homedir(), '.gemini', 'antigravity', 'theme-patch', 'core', 'daemon.mjs');
  if (fs.existsSync(realThemeDaemon)) {
    spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', realThemeDaemon, '--once'], {
      stdio: 'ignore',
      windowsHide: true
    });
  }

  if (process.platform === 'win32') {
    const existingTask = spawnSync('schtasks', ['/Query', '/TN', 'AntigravityThemeDaemon'], {
      stdio: 'ignore',
      windowsHide: true
    });
    if (existingTask.status === 0) {
      spawnSync('schtasks', ['/Run', '/TN', 'AntigravityThemeDaemon'], {
        stdio: 'ignore',
        windowsHide: true
      });
    } else {
      const themeVbs = path.join(os.homedir(), '.gemini', 'antigravity', 'theme-patch', 'AntigravityThemeDaemon.vbs');
      if (fs.existsSync(themeVbs)) {
        const taskRes = registerWindowsLogonVbsTask('AntigravityThemeDaemon', themeVbs, 'AntigravityThemeDaemon');
        if (!taskRes.ok) {
          console.warn(`      [WARN] Could not promote AntigravityThemeDaemon to Scheduled Task: ${taskRes.reason}`);
        }
      }
    }
  }
}

async function main() {
  const major = Number.parseInt(process.versions.node.split('.')[0], 10);
  if (major < 22) {
    throw new Error(`Node.js >= 22.0.0 required (current: ${process.version})`);
  }

  const themeRepoDir = path.resolve(
    getArg('--theme-repo-dir', path.join(os.homedir(), '.gemini', 'antigravity', 'chuanban-theme-repo'))
  );
  const backupDir = resolveBackupDir();

  if (DRY_RUN) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          node: process.version,
          platform: process.platform,
          skillRoot: SKILL_ROOT,
          themeRepoDir,
          backupDir
        },
        null,
        2
      )
    );
    return;
  }

  await cleanupLegacySecondaryDaemon();
  installChuanbanTheme(themeRepoDir, backupDir);

  if (GO_MEM_LIMIT) {
    const res =
      String(GO_MEM_LIMIT).toLowerCase() === 'off'
        ? unsetGoMemLimit()
        : setGoMemLimit(GO_MEM_LIMIT);
    if (!res.ok) {
      throw new Error(`Failed to configure GOMEMLIMIT (${GO_MEM_LIMIT}): ${res.error}`);
    }
    console.log(
      `      [GOMEMLIMIT] ${res.action === 'unset' ? 'Removed user GOMEMLIMIT' : `Configured GOMEMLIMIT=${res.configuredValue}`} (${res.note})`
    );
  } else {
    const memStatus = getGoMemLimitStatus();
    if (!memStatus.configured) {
      console.log(
        `      [TIP] Optional Go language_server memory cap not set. To cap RAM gently, run: node scripts/go-mem-limit.mjs --set ${memStatus.recommendedValue}`
      );
    }
  }

  if (!SKIP_VERIFY) {
    console.log('[2/2] Waiting for daemon warmup & verifying live state...');
    await new Promise((r) => setTimeout(r, 4500));
    const vRes = spawnSync(process.execPath, [path.join(__dirname, 'verify.mjs')], {
      stdio: 'inherit',
      windowsHide: true
    });
    if (vRes.status !== 0) {
      console.log('      Initial verify still warming up; retrying verify.mjs in 6s...');
      await new Promise((r) => setTimeout(r, 6000));
      runChecked(process.execPath, [path.join(__dirname, 'verify.mjs')]);
    }
  }
}

main().catch((err) => {
  console.error('[setup ERROR]', err?.stack || err?.message || String(err));
  process.exit(1);
});
