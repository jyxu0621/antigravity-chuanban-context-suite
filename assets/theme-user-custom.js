/**
 * user/custom.js — Antigravity Chuanban Plus 扩展脚本（纯事件驱动，零额外轮询）
 * 1. 底部输入框 DSH 实时指标胶囊（适配船板 v6.0–v6.3.19+）：
 *    在 metricsMode="full" 下格式化 #ag-live-metrics-pill 为
 *    `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>`，
 *    保留船板原生彩色进度圆环 SVG 与完整悬停详情卡；compact 模式原样透传。
 * 2. 工作台高频效率增强（纯 DOM API，零 innerHTML，不拦截船板右键事件）：
 *    - Alt+↑ / Alt+↓ 对话轮次跳转（非编辑焦点生效）
 *    - 已完成 >= 48 行长代码块手动折叠/展开（流式生成期自动跳过）
 *    - CSS.highlights 零 DOM 篡改裸链接与本地路径高亮（Ctrl/Cmd+点击打开或复制）
 *    - 船板原生右键菜单底部协同追加（@引用填入 / 裸链接操作 / 斜杠指令芯片 / 轮次导航）
 */

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.location && window.location.protocol === 'plugin:') return;

  try {
    if (typeof window.__agSuiteMetricsCleanup === 'function') {
      window.__agSuiteMetricsCleanup();
    }
  } catch {}

  for (const staleId of ['ag-topbar-telemetry', 'ag-topbar-telemetry-popover', 'ag-topbar-telemetry-style']) {
    try {
      document.getElementById(staleId)?.remove();
    } catch {}
  }

  // =========================================================================
  // 1. 底部胶囊 DSH 风格格式化（纯事件驱动，零额外轮询，适配船板 v6.0–v6.3.19+）
  // =========================================================================
  function parseTokValue(str) {
    if (!str) return null;
    const m = String(str).trim().match(/^(\d+(?:\.\d+)?)([kKmM])?$/);
    if (!m) return null;
    const n = parseFloat(m[1]);
    if (!Number.isFinite(n)) return null;
    const unit = (m[2] || '').toLowerCase();
    if (unit === 'm') return n * 1e6;
    if (unit === 'k') return n * 1e3;
    return n;
  }

  function parseMetricsPayload(payload) {
    if (!payload || !payload.hasData) return null;
    const inlineHtml = String(payload.__agRawInlineHtml || payload.inlineHtml || '');
    const tooltipHtml = String(payload.tooltipHtml || '');
    const tmp = document.createElement('div');
    tmp.innerHTML = inlineHtml;
    const plain = (tmp.textContent || '').replace(/\s+/g, ' ').trim();

    let ttPlain = '';
    if (tooltipHtml) {
      const ttTmp = document.createElement('div');
      ttTmp.innerHTML = tooltipHtml;
      ttPlain = (ttTmp.textContent || '').replace(/\s+/g, ' ').trim();
    }

    const tpsMatch = plain.match(/(\d+(?:\.\d+)?)\s*tok\/s/i);
    let ttftMatch = plain.match(/\b(TTFT|Hold)\s+([0-9.]+s)/i);
    if (!ttftMatch && ttPlain) {
      const ttTtft = ttPlain.match(/\b(TTFT|Hold)\s+([0-9.]+)s\b/i);
      if (ttTtft) {
        const secs = parseFloat(ttTtft[2]);
        ttftMatch = [ttTtft[0], ttTtft[1], Number.isFinite(secs) ? `${secs.toFixed(1)}s` : `${ttTtft[2]}s`];
      }
    }

    let ctxUsed = null;
    let ctxLimit = null;
    let pct = null;

    // 1) 兼容船板 v6.0–v6.2 旧格式：Ctx 182k/512k (36%)
    const legacyCtx = plain.match(/\bCtx\s+([0-9.]+[kKmM]?)\s*\/\s*([0-9.]+[kKmM]?)\s*\((\d+)%\)/i);
    if (legacyCtx) {
      ctxUsed = legacyCtx[1];
      ctxLimit = legacyCtx[2];
      pct = Math.max(0, Math.min(100, parseInt(legacyCtx[3], 10) || 0));
    } else {
      // 2) 适配船板 v6.3.2–v6.3.19+ 新格式：450/512k 或 450k/512k + tooltipHtml 中的百分比
      const ratioMatch = plain.match(/(?:^|[\s·])(\d+(?:\.\d+)?[kKmM]?)\s*\/\s*(\d+(?:\.\d+)?[kKmM])(?=$|[\s·])/i);
      if (ratioMatch) {
        ctxUsed = ratioMatch[1];
        ctxLimit = ratioMatch[2];
        const ttPct = ttPlain.match(/(?:已用|used)\s*(\d+)%|(\d+)%\s*(?:used|已用)/i);
        if (ttPct) {
          pct = Math.max(0, Math.min(100, parseInt(ttPct[1] || ttPct[2], 10) || 0));
        } else {
          const limitUnitMatch = ctxLimit.match(/[kKmM]$/);
          const usedForCalc = /[kKmM]$/.test(ctxUsed) || !limitUnitMatch ? ctxUsed : `${ctxUsed}${limitUnitMatch[0]}`;
          const uVal = parseTokValue(usedForCalc);
          const lVal = parseTokValue(ctxLimit);
          if (uVal !== null && lVal && lVal > 0) {
            pct = Math.max(0, Math.min(100, Math.round((uVal / lVal) * 100)));
          }
        }
      }
    }

    const outMatch = plain.match(/\bOut\s+([0-9.]+[kKmM]?)/i);
    const subMatch = plain.match(/(\+\d+\s*sub)/i);
    const ringMatch = inlineHtml.match(/<svg\b[^>]*class="[^"]*\bag-ctx-ring\b[^"]*"[\s\S]*?<\/svg>/i);

    let ctxClass = 'ag-ctx-ok';
    if (inlineHtml.includes('ag-ctx-crit')) ctxClass = 'ag-ctx-crit';
    else if (inlineHtml.includes('ag-ctx-warn')) ctxClass = 'ag-ctx-warn';

    return {
      plain,
      tps: tpsMatch ? tpsMatch[1] : null,
      ttftKind: ttftMatch ? ttftMatch[1] : null,
      ttftVal: ttftMatch ? ttftMatch[2] : null,
      ctxUsed,
      ctxLimit,
      ctxPct: pct,
      ctxClass,
      outTok: outMatch ? outMatch[1] : null,
      subBadge: subMatch ? subMatch[1] : null,
      ringSvg: ringMatch ? ringMatch[0] : ''
    };
  }

  function buildDshBottomInlineHtml(parsed, fallbackHtml) {
    if (!parsed || (!parsed.ctxUsed && !parsed.tps && !parsed.outTok)) return fallbackHtml || '';
    const parts = [];
    if (parsed.ctxUsed && parsed.ctxLimit && parsed.ctxPct !== null) {
      parts.push(
        `<span>入 ${parsed.ctxUsed}/${parsed.ctxLimit} <span class="${parsed.ctxClass}">(${parsed.ctxPct}%)</span></span>`
      );
    } else if (parsed.ctxUsed && parsed.ctxLimit) {
      parts.push(`<span>入 <span class="${parsed.ctxClass}">${parsed.ctxUsed}/${parsed.ctxLimit}</span></span>`);
    }
    if (parsed.outTok) {
      parts.push(`<span>出 ${parsed.outTok}</span>`);
    }
    if (parsed.tps) {
      parts.push(`<span>${parsed.tps} tok/s</span>`);
    }
    if (parsed.ttftVal) {
      const lbl = parsed.ttftKind && parsed.ttftKind.toLowerCase() === 'hold' ? '等待' : '首字';
      parts.push(`<span>${lbl} ${parsed.ttftVal}</span>`);
    }
    if (parsed.subBadge) {
      parts.push(`<span class="ag-sub-badge">${parsed.subBadge}</span>`);
    }
    const body = parts.join('<span class="ag-sep">·</span>');
    return parsed.ringSvg ? `${body}${parsed.ringSvg}` : body;
  }

  const DSH_FORMAT_VER = 2;

  function transformPayloadForBottom(payload) {
    if (!payload || !payload.hasData || !payload.inlineHtml) return payload;
    if (payload.__agDshFormatted === DSH_FORMAT_VER) return payload;
    const rawInline = String(payload.__agRawInlineHtml || payload.inlineHtml);
    const parsed = parseMetricsPayload(payload);
    if (!parsed) return payload;
    // 兼容船板 compact 纯圆环模式：仅在 plain 无 Out 且无 Ctx 时原样透传
    if (parsed.ringSvg && !parsed.outTok && !/\bCtx\b/i.test(parsed.plain)) {
      return Object.assign({}, payload, {
        __agDshFormatted: DSH_FORMAT_VER,
        __agRawInlineHtml: rawInline,
        inlineHtml: rawInline
      });
    }
    return Object.assign({}, payload, {
      __agDshFormatted: DSH_FORMAT_VER,
      __agRawInlineHtml: rawInline,
      inlineHtml: buildDshBottomInlineHtml(parsed, rawInline)
    });
  }

  const origRenderMetrics = typeof window.__ag_render_metrics === 'function' ? window.__ag_render_metrics : null;
  const wrappedRenderMetrics = function (payload) {
    const transformed = transformPayloadForBottom(payload);
    if (origRenderMetrics) {
      origRenderMetrics.call(this, transformed);
    }
  };
  if (origRenderMetrics) {
    window.__ag_render_metrics = wrappedRenderMetrics;
  }

  function refreshExistingBottomPills() {
    try {
      const byId = window.__ag_metrics_by_id;
      if (byId && typeof byId === 'object') {
        for (const k of Object.keys(byId)) {
          if (byId[k] && byId[k].hasData && byId[k].__agDshFormatted !== DSH_FORMAT_VER) {
            byId[k] = transformPayloadForBottom(byId[k]);
          }
        }
      }
      if (window.__ag_last_metrics && window.__ag_last_metrics.hasData && window.__ag_last_metrics.__agDshFormatted !== DSH_FORMAT_VER) {
        window.__ag_last_metrics = transformPayloadForBottom(window.__ag_last_metrics);
      }
      document.querySelectorAll('#ag-live-metrics-pill, .ag-live-metrics-pill').forEach((pill) => {
        const cid = String(pill.getAttribute('data-ag-cascade-id') || '').trim().toLowerCase();
        const textEl = pill.querySelector('.ag-live-metrics-text, #ag-live-metrics-text') || pill;
        const p = (byId && cid && byId[cid]) || window.__ag_last_metrics || null;
        if (p && p.hasData && p.inlineHtml && textEl && textEl.innerHTML !== p.inlineHtml) {
          textEl.innerHTML = p.inlineHtml;
        }
      });
    } catch {}
  }

  refreshExistingBottomPills();

  function cleanupMetrics() {
    if (origRenderMetrics && window.__ag_render_metrics === wrappedRenderMetrics) {
      window.__ag_render_metrics = origRenderMetrics;
    }
    if (window.__agSuiteMetricsCleanup === cleanupMetrics) {
      delete window.__agSuiteMetricsCleanup;
    }
  }

  window.__agSuiteMetricsCleanup = cleanupMetrics;
  if (typeof ctx !== 'undefined' && typeof ctx?.onCleanup === 'function') {
    ctx.onCleanup(cleanupMetrics);
  } else if (typeof boot !== 'undefined' && typeof boot?.onCleanup === 'function') {
    boot.onCleanup(cleanupMetrics);
  }
})();

// =========================================================================
// 2. 工作台高频效率增强（纯 DOM API · 零 innerHTML · 零轮询）
//    2A. Alt+↑ / Alt+↓ 对话轮次跳转（非编辑焦点生效）
//    2B. 长代码块（>= 48 行）手动折叠/展开（流式生成期自动跳过）
//    2C. CSS.highlights 零 DOM 篡改裸链接/本地路径高亮 + Ctrl/Cmd+点击打开或复制
//    2D. 船板原生右键菜单底部协同追加（@引用 / 裸链接 / 斜杠指令芯片 / 轮次导航）
// =========================================================================
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.location && window.location.protocol === 'plugin:') return;

  try {
    if (typeof window.__agSuiteWorkbenchCleanup === 'function') {
      window.__agSuiteWorkbenchCleanup();
    }
  } catch {}

  if (document.getElementById('ag-prism-overlay-portal') || document.querySelector('.ag-cs-ctx-menu')) {
    return;
  }

  const CONV_SEL = '[data-testid="conversation-view"]';
  const TURN_SEL = '[data-testid="user-input-step"]';
  const INPUT_BOX_SEL = '[data-testid="agent-input-box"]';
  const STREAMING_SEL = '[data-testid="input-cancel-button"]';
  const CHUANBAN_MENU_ID = 'ag-custom-context-menu';
  const EDITABLE_SEL =
    'input, textarea, select, [contenteditable="true"], [role="textbox"], .monaco-editor, .cm-editor';
  const MIN_FOLD_LINES = 48;
  const BARE_LINK_HL_NAME = 'ag-suite-bare-link';
  const BARE_TOKEN_RE =
    /(?:https?:\/\/[^\s<>"'`)\]}，。；！？、]+|(?:[A-Za-z]:\\|\/(?:Users|home|opt|etc|var|tmp|mnt|Volumes)\/)[^\s<>"'`)\]}，。；！？、]*\.[A-Za-z0-9]{1,10}(?:#L\d+(?:-L?\d+)?)?)/g;
  const WIN_PATH_RE = /^[A-Za-z]:[\\/]/;
  const POSIX_PATH_RE = /^\/(?:Users|home|opt|etc|var|tmp|mnt|Volumes)\//;
  const SLASH_ITEMS = ['/compact', '/plan', '/grill-me', '/learn', '/goal'];

  let disposed = false;
  let scanTimer = null;
  let toastTimer = null;
  let convObserver = null;
  let observedConv = null;
  let bodyMenuObserver = null;
  let lastRightClickCtx = null;
  let fallbackMenu = null;
  let toastEl = null;

  function markOwned(el) {
    if (!el || !el.setAttribute) return el;
    el.setAttribute('data-ag-plugin-ui', '1');
    el.setAttribute('data-ag-suite-owned', '1');
    el.setAttribute('data-ag-no-i18n', '1');
    el.setAttribute('translate', 'no');
    return el;
  }

  function isEditableTarget(node) {
    if (!node || node.nodeType !== 1) return false;
    return Boolean(node.closest && node.closest(EDITABLE_SEL));
  }

  function showToast(text) {
    if (disposed || !document.body) return;
    if (!toastEl || !toastEl.isConnected) {
      toastEl = markOwned(document.createElement('div'));
      toastEl.className = 'ag-suite-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.setAttribute('data-open', '1');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastTimer = null;
      if (toastEl) toastEl.removeAttribute('data-open');
    }, 1400);
  }

  function copyToClipboard(text) {
    if (!text) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        void navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast('已复制');
    } catch {}
  }

  function openExternalUrl(url) {
    if (!url || !/^https?:\/\//i.test(url)) return;
    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {}
  }

  function fillComposerText(snippet, toastMsg) {
    const box = document.querySelector(INPUT_BOX_SEL);
    const editable =
      (box && box.querySelector('[contenteditable="true"]')) ||
      document.querySelector('[contenteditable="true"][role="combobox"]');
    if (!editable) {
      showToast('未找到输入框');
      return;
    }
    editable.focus();
    try {
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(editable);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
      const current = (editable.textContent || '').trim();
      const prefix = current ? (current.endsWith(' ') ? '' : ' ') : '';
      const ok =
        typeof document.execCommand === 'function' &&
        document.execCommand('insertText', false, `${prefix}${snippet} `);
      if (!ok) {
        editable.textContent = current ? `${current} ${snippet} ` : `${snippet} `;
        editable.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch {
      editable.textContent = `${snippet} `;
      editable.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (toastMsg) showToast(toastMsg);
  }

  function cleanTrailingPunct(token) {
    let s = String(token || '').trim();
    while (s.length > 4 && /[.,;:!?)'"`]$/.test(s)) {
      if (s.endsWith(')') && (s.match(/\(/g) || []).length >= (s.match(/\)/g) || []).length) break;
      s = s.slice(0, -1);
    }
    return s;
  }

  function extractTokenAtPoint(clientX, clientY) {
    let textNode = null;
    let offset = 0;
    try {
      if (typeof document.caretPositionFromPoint === 'function') {
        const pos = document.caretPositionFromPoint(clientX, clientY);
        if (pos && pos.offsetNode && pos.offsetNode.nodeType === 3) {
          textNode = pos.offsetNode;
          offset = pos.offset;
        }
      } else if (typeof document.caretRangeFromPoint === 'function') {
        const range = document.caretRangeFromPoint(clientX, clientY);
        if (range && range.startContainer && range.startContainer.nodeType === 3) {
          textNode = range.startContainer;
          offset = range.startOffset;
        }
      }
    } catch {}
    if (!textNode || !textNode.nodeValue) return null;
    const text = textNode.nodeValue;
    BARE_TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = BARE_TOKEN_RE.exec(text)) !== null) {
      const cleaned = cleanTrailingPunct(m[0]);
      const start = m.index;
      const end = start + cleaned.length;
      if (offset >= start && offset <= end) {
        if (/^https?:\/\//i.test(cleaned)) {
          return { kind: 'url', value: cleaned };
        }
        if (WIN_PATH_RE.test(cleaned) || POSIX_PATH_RE.test(cleaned)) {
          return { kind: 'file', value: cleaned };
        }
      }
    }
    return null;
  }

  function resolveFilePathFromElement(target) {
    if (!target || target.nodeType !== 1) return null;
    const link = target.closest('a[href^="file:"], [data-uri^="file:"]');
    if (link) {
      const raw = link.getAttribute('href') || link.getAttribute('data-uri') || '';
      if (raw) {
        try {
          const u = new URL(raw);
          let p = decodeURIComponent(u.pathname);
          if (/^\/[A-Za-z]:\//.test(p)) p = p.slice(1);
          return p;
        } catch {
          return raw;
        }
      }
    }
    const pill = target.closest('.inline-pill, [data-testid="doc-row-title"]');
    if (pill) {
      const title = (pill.getAttribute('title') || pill.getAttribute('data-path') || pill.textContent || '').trim();
      if (WIN_PATH_RE.test(title) || POSIX_PATH_RE.test(title)) return cleanTrailingPunct(title);
    }
    return null;
  }

  // --- 2A. Alt+↑ / Alt+↓ 上下轮次跳转 ---
  function getTurns() {
    const conv = document.querySelector(CONV_SEL);
    if (!conv) return [];
    return Array.from(conv.querySelectorAll(TURN_SEL));
  }

  function jumpTurn(direction) {
    const turns = getTurns();
    if (turns.length === 0) return false;
    const viewport = document.querySelector('[data-testid="autoscroll-viewport"]');
    const vpTop = viewport ? viewport.getBoundingClientRect().top : 64;

    let currentIdx = -1;
    for (let i = 0; i < turns.length; i++) {
      if (turns[i].getBoundingClientRect().top <= vpTop + 48) currentIdx = i;
    }

    let nextIdx;
    if (direction < 0) {
      if (currentIdx <= 0) nextIdx = 0;
      else nextIdx = turns[currentIdx].getBoundingClientRect().top < vpTop - 24 ? currentIdx : currentIdx - 1;
    } else {
      nextIdx = currentIdx < turns.length - 1 ? currentIdx + 1 : turns.length - 1;
    }

    const target = turns[nextIdx];
    if (!target) return false;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const bubble = target.querySelector('[data-testid="user-message-bubble"]') || target;
    bubble.classList.remove('ag-suite-turn-flash');
    void bubble.offsetWidth;
    bubble.classList.add('ag-suite-turn-flash');
    setTimeout(() => {
      try {
        bubble.classList.remove('ag-suite-turn-flash');
      } catch {}
    }, 900);
    showToast(`轮次 ${nextIdx + 1} / ${turns.length}`);
    return true;
  }

  // --- 2B. 长代码块折叠 + 2C. CSS.highlights 裸链接/路径高亮 ---
  function enhanceCodeBlocksAndBareLinks() {
    if (disposed) return;
    if (document.querySelector(STREAMING_SEL)) return;
    const conv = document.querySelector(CONV_SEL);
    if (!conv) return;

    const pres = conv.querySelectorAll('pre');
    for (let i = 0; i < pres.length; i++) {
      const pre = pres[i];
      if (!pre || !pre.parentElement || pre.dataset.agSuiteFoldInit === '1') continue;
      if (pre.closest('.monaco-editor, .cm-editor')) continue;
      const text = pre.textContent || '';
      if (text.length < 400) continue;
      let lines = 1;
      for (let j = 0; j < text.length; j++) {
        if (text.charCodeAt(j) === 10) lines += 1;
      }
      if (lines < MIN_FOLD_LINES) continue;

      pre.dataset.agSuiteFoldInit = '1';
      const bar = markOwned(document.createElement('div'));
      bar.className = 'ag-suite-code-bar';

      const meta = markOwned(document.createElement('span'));
      meta.className = 'ag-suite-code-meta';
      meta.textContent = `长代码块 · ${lines} 行`;

      const btn = markOwned(document.createElement('button'));
      btn.type = 'button';
      btn.className = 'ag-suite-code-btn';
      btn.textContent = '收起';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const collapsed = pre.classList.toggle('ag-suite-code-collapsed');
        btn.textContent = collapsed ? `展开 (${lines} 行)` : '收起';
        if (collapsed && bar.getBoundingClientRect().top < 56) {
          bar.scrollIntoView({ behavior: 'auto', block: 'nearest' });
        }
      });

      bar.appendChild(meta);
      bar.appendChild(btn);
      pre.parentElement.insertBefore(bar, pre);
    }

    if (typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight === 'function') {
      try {
        const ranges = [];
        const walker = document.createTreeWalker(conv, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            const v = node.nodeValue;
            if (!v || v.length < 8) return NodeFilter.FILTER_REJECT;
            if (!v.includes('://') && !v.includes(':\\') && !v.includes('/Users/') && !v.includes('/home/')) {
              return NodeFilter.FILTER_REJECT;
            }
            const p = node.parentElement;
            if (!p || p.closest('a, pre, button, input, textarea, [contenteditable="true"], [data-ag-plugin-ui]')) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        });
        let cur;
        while ((cur = walker.nextNode()) && ranges.length < 250) {
          const text = cur.nodeValue || '';
          BARE_TOKEN_RE.lastIndex = 0;
          let m;
          while ((m = BARE_TOKEN_RE.exec(text)) !== null && ranges.length < 250) {
            const cleaned = cleanTrailingPunct(m[0]);
            if (cleaned.length < 8) continue;
            const r = new Range();
            r.setStart(cur, m.index);
            r.setEnd(cur, m.index + cleaned.length);
            ranges.push(r);
          }
        }
        if (ranges.length > 0) {
          CSS.highlights.set(BARE_LINK_HL_NAME, new Highlight(...ranges));
        } else {
          CSS.highlights.delete(BARE_LINK_HL_NAME);
        }
      } catch {}
    }
  }

  function scheduleScan() {
    if (disposed) return;
    if (scanTimer) clearTimeout(scanTimer);
    scanTimer = setTimeout(() => {
      scanTimer = null;
      enhanceCodeBlocksAndBareLinks();
    }, 450);
  }

  function bindConversationObserver() {
    if (disposed) return;
    const conv = document.querySelector(CONV_SEL);
    if (!conv) {
      if (convObserver) {
        try { convObserver.disconnect(); } catch {}
        convObserver = null;
        observedConv = null;
      }
      return;
    }
    if (conv === observedConv && convObserver) return;
    if (convObserver) {
      try { convObserver.disconnect(); } catch {}
    }
    observedConv = conv;
    convObserver = new MutationObserver((mutations) => {
      if (disposed) return;
      for (let i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes && mutations[i].addedNodes.length > 0) {
          scheduleScan();
          break;
        }
      }
    });
    convObserver.observe(conv, { childList: true, subtree: true });
    scheduleScan();
  }

  // --- 2D. 船板原生右键菜单协同增强 ---
  function closeFallbackMenu() {
    if (fallbackMenu) {
      try { fallbackMenu.remove(); } catch {}
      fallbackMenu = null;
    }
  }

  function dismissChuanbanMenu() {
    try {
      const m = document.getElementById(CHUANBAN_MENU_ID);
      if (m) m.remove();
    } catch {}
    closeFallbackMenu();
  }

  function makeMenuButton(label, hint, onSelect) {
    const btn = markOwned(document.createElement('button'));
    btn.type = 'button';
    btn.className = 'ag-suite-ctx-item';
    const lbl = markOwned(document.createElement('span'));
    lbl.className = 'ag-suite-ctx-lbl';
    lbl.textContent = label;
    btn.appendChild(lbl);
    if (hint) {
      const h = markOwned(document.createElement('span'));
      h.className = 'ag-suite-ctx-hint';
      h.textContent = hint;
      btn.appendChild(h);
    }
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dismissChuanbanMenu();
      onSelect();
    });
    return btn;
  }

  function buildExtensionFragment(ctxInfo) {
    const frag = document.createDocumentFragment();
    let hasItems = false;

    const addSep = () => {
      const sep = markOwned(document.createElement('div'));
      sep.className = 'ag-suite-ctx-sep';
      frag.appendChild(sep);
    };

    if (ctxInfo.filePath) {
      addSep();
      hasItems = true;
      frag.appendChild(
        makeMenuButton('📎 作为 @引用 填入', '', () => {
          fillComposerText(`@${ctxInfo.filePath}`, '已填入 @引用');
        })
      );
      if (ctxInfo.fromBareText) {
        frag.appendChild(
          makeMenuButton('📋 复制裸路径', '', () => copyToClipboard(ctxInfo.filePath))
        );
      }
    } else if (ctxInfo.bareUrl) {
      addSep();
      hasItems = true;
      frag.appendChild(
        makeMenuButton('🌐 打开裸链接', '', () => openExternalUrl(ctxInfo.bareUrl))
      );
      frag.appendChild(
        makeMenuButton('🔗 复制裸链接', '', () => copyToClipboard(ctxInfo.bareUrl))
      );
    }

    if (ctxInfo.inConv && !ctxInfo.isEditable && !ctxInfo.hasSelection) {
      addSep();
      hasItems = true;
      const chipRow = markOwned(document.createElement('div'));
      chipRow.className = 'ag-suite-ctx-chip-row';
      for (const cmd of SLASH_ITEMS) {
        const chip = markOwned(document.createElement('button'));
        chip.type = 'button';
        chip.className = 'ag-suite-ctx-chip';
        chip.textContent = cmd;
        chip.addEventListener('mousedown', (e) => e.preventDefault());
        chip.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          dismissChuanbanMenu();
          fillComposerText(cmd, `已填入 ${cmd}（按 Enter 发送）`);
        });
        chipRow.appendChild(chip);
      }
      frag.appendChild(chipRow);

      const navRow = markOwned(document.createElement('div'));
      navRow.className = 'ag-suite-ctx-chip-row';
      for (const [lbl, fn] of [
        ['↑ 上一轮', () => jumpTurn(-1)],
        ['↓ 下一轮', () => jumpTurn(1)],
        ['↓ 底部', () => {
          const vp = document.querySelector('[data-testid="autoscroll-viewport"]');
          if (vp) vp.scrollTo({ top: vp.scrollHeight, behavior: 'smooth' });
        }]
      ]) {
        const nb = markOwned(document.createElement('button'));
        nb.type = 'button';
        nb.className = 'ag-suite-ctx-chip';
        nb.textContent = lbl;
        nb.addEventListener('mousedown', (e) => e.preventDefault());
        nb.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          dismissChuanbanMenu();
          fn();
        });
        navRow.appendChild(nb);
      }
      frag.appendChild(navRow);
    }

    return hasItems ? frag : null;
  }

  function computeRightClickCtx(target, clientX, clientY) {
    if (!target || target.nodeType !== 1) return null;
    if (target.closest(`#${CHUANBAN_MENU_ID}`)) return null;
    const inConv = Boolean(target.closest(CONV_SEL));
    const isEditable = isEditableTarget(target);
    const hasSelection = String(window.getSelection ? window.getSelection().toString() : '').trim().length > 0;
    const elemFile = resolveFilePathFromElement(target);
    const bareToken = !elemFile && !target.closest('a[href]') ? extractTokenAtPoint(clientX, clientY) : null;
    const ctxInfo = {
      inConv,
      isEditable,
      hasSelection,
      filePath: elemFile || (bareToken && bareToken.kind === 'file' ? bareToken.value : null),
      fromBareText: Boolean(!elemFile && bareToken && bareToken.kind === 'file'),
      bareUrl: bareToken && bareToken.kind === 'url' ? bareToken.value : null,
      clientX,
      clientY,
      ts: Date.now()
    };
    if (!ctxInfo.filePath && !ctxInfo.bareUrl && !(ctxInfo.inConv && !ctxInfo.isEditable && !ctxInfo.hasSelection)) {
      return null;
    }
    return ctxInfo;
  }

  function enhanceChuanbanMenuNode(chuanbanMenu) {
    if (disposed || !chuanbanMenu || !chuanbanMenu.isConnected) return;
    if (chuanbanMenu.querySelector('[data-ag-suite-ext="1"]')) return;

    let ctxInfo =
      lastRightClickCtx && Date.now() - lastRightClickCtx.ts < 800 ? lastRightClickCtx : null;
    if (!ctxInfo) {
      const r = chuanbanMenu.getBoundingClientRect();
      const px = Math.max(4, Math.min(window.innerWidth - 4, Math.round(r.left)));
      const py = Math.max(4, Math.min(window.innerHeight - 4, Math.round(r.top)));
      const stack = typeof document.elementsFromPoint === 'function' ? document.elementsFromPoint(px, py) : [];
      const under = stack.find((el) => el && !el.closest(`#${CHUANBAN_MENU_ID}`));
      ctxInfo = computeRightClickCtx(under, px, py);
    }
    if (!ctxInfo) return;

    const frag = buildExtensionFragment(ctxInfo);
    if (!frag) return;
    const holder = markOwned(document.createElement('div'));
    holder.setAttribute('data-ag-suite-ext', '1');
    holder.appendChild(frag);
    chuanbanMenu.appendChild(holder);
    const rect = chuanbanMenu.getBoundingClientRect();
    if (rect.bottom > window.innerHeight - 8) {
      chuanbanMenu.style.top = `${Math.max(8, window.innerHeight - rect.height - 8)}px`;
    }
  }

  function onRightPointerDown(ev) {
    if (disposed || ev.button !== 2 || ev.shiftKey) return;
    const target = ev.target && ev.target.nodeType === 1 ? ev.target : ev.target?.parentElement;
    lastRightClickCtx = computeRightClickCtx(target, ev.clientX, ev.clientY);
  }

  function onContextMenuFallback(ev) {
    if (disposed || ev.shiftKey) return;
    closeFallbackMenu();
    const target = ev.target && ev.target.nodeType === 1 ? ev.target : ev.target?.parentElement;
    const ctxInfo = computeRightClickCtx(target, ev.clientX, ev.clientY);
    if (ctxInfo) lastRightClickCtx = ctxInfo;
    if (!window.__ag_core_context_menu_active && ctxInfo && (ctxInfo.filePath || ctxInfo.bareUrl)) {
      ev.preventDefault();
      const frag = buildExtensionFragment(ctxInfo);
      if (!frag) return;
      const menu = markOwned(document.createElement('div'));
      menu.className = 'ag-suite-ctx-menu';
      menu.setAttribute('role', 'menu');
      menu.appendChild(frag);
      document.body.appendChild(menu);
      const rect = menu.getBoundingClientRect();
      menu.style.left = `${Math.min(ev.clientX, Math.max(8, window.innerWidth - rect.width - 10))}px`;
      menu.style.top = `${Math.min(ev.clientY, Math.max(8, window.innerHeight - rect.height - 10))}px`;
      fallbackMenu = menu;
    }
  }

  function bindBodyMenuObserver() {
    if (disposed || !document.body || bodyMenuObserver) return;
    bodyMenuObserver = new MutationObserver((mutations) => {
      if (disposed) return;
      for (let i = 0; i < mutations.length; i++) {
        const added = mutations[i].addedNodes;
        for (let j = 0; j < added.length; j++) {
          const n = added[j];
          if (n && n.nodeType === 1 && n.id === CHUANBAN_MENU_ID) {
            enhanceChuanbanMenuNode(n);
            return;
          }
        }
      }
    });
    bodyMenuObserver.observe(document.body, { childList: true });
  }

  function onCtrlClickBareLink(ev) {
    if (disposed || !(ev.ctrlKey || ev.metaKey) || ev.button !== 0) return;
    const target = ev.target && ev.target.nodeType === 1 ? ev.target : ev.target?.parentElement;
    if (!target || !target.closest(CONV_SEL)) return;
    if (target.closest('a[href], button, [role="button"], input, textarea, [contenteditable="true"]')) return;
    const token = extractTokenAtPoint(ev.clientX, ev.clientY);
    if (!token) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (token.kind === 'url') {
      openExternalUrl(token.value);
    } else if (token.kind === 'file') {
      copyToClipboard(token.value);
    }
  }

  function onKeyDown(ev) {
    if (disposed) return;
    if (ev.key === 'Escape' && fallbackMenu) {
      closeFallbackMenu();
      return;
    }
    if (!ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return;
    if (isEditableTarget(document.activeElement) || isEditableTarget(ev.target)) return;
    if (jumpTurn(ev.key === 'ArrowUp' ? -1 : 1)) {
      ev.preventDefault();
    }
  }

  function onGlobalPointerDown(ev) {
    if (fallbackMenu && !fallbackMenu.contains(ev.target)) {
      closeFallbackMenu();
    }
  }

  function onRouteOrClickCheck() {
    if (disposed) return;
    if (!observedConv || !observedConv.isConnected) {
      bindConversationObserver();
    }
  }

  function cleanupWorkbench() {
    if (disposed) return;
    disposed = true;
    closeFallbackMenu();
    if (scanTimer) { clearTimeout(scanTimer); scanTimer = null; }
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
    if (convObserver) {
      try { convObserver.disconnect(); } catch {}
      convObserver = null;
    }
    if (bodyMenuObserver) {
      try { bodyMenuObserver.disconnect(); } catch {}
      bodyMenuObserver = null;
    }
    observedConv = null;
    lastRightClickCtx = null;
    try {
      if (typeof CSS !== 'undefined' && CSS.highlights) CSS.highlights.delete(BARE_LINK_HL_NAME);
    } catch {}
    if (toastEl) {
      try { toastEl.remove(); } catch {}
      toastEl = null;
    }
    document.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('pointerdown', onRightPointerDown, true);
    window.removeEventListener('contextmenu', onContextMenuFallback, true);
    document.removeEventListener('click', onCtrlClickBareLink, true);
    document.removeEventListener('pointerdown', onGlobalPointerDown, true);
    document.removeEventListener('click', onRouteOrClickCheck, true);
    window.removeEventListener('blur', closeFallbackMenu);
    if (window.__agSuiteWorkbenchCleanup === cleanupWorkbench) {
      delete window.__agSuiteWorkbenchCleanup;
    }
  }

  window.__agSuiteWorkbenchCleanup = cleanupWorkbench;
  if (typeof ctx !== 'undefined' && typeof ctx?.onCleanup === 'function') {
    ctx.onCleanup(cleanupWorkbench);
  } else if (typeof boot !== 'undefined' && typeof boot?.onCleanup === 'function') {
    boot.onCleanup(cleanupWorkbench);
  }

  document.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('pointerdown', onRightPointerDown, true);
  window.addEventListener('contextmenu', onContextMenuFallback, true);
  document.addEventListener('click', onCtrlClickBareLink, true);
  document.addEventListener('pointerdown', onGlobalPointerDown, true);
  document.addEventListener('click', onRouteOrClickCheck, true);
  window.addEventListener('blur', closeFallbackMenu);
  bindBodyMenuObserver();
  bindConversationObserver();
})();
