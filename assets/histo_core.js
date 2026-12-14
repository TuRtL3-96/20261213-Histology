/* ============================================================================
   組織學互動圖譜共用引擎 (assets/histo_core.js · v3)
   1. 黑／白底跨 iframe 雙向同步
   2. Recall Mode 背誦遮罩點擊揭曉
   3. 頁內即時搜尋
   4. ★ v3 智慧圖庫引擎：
      - 單次批次向 Wikimedia Commons API 解析所有圖片之高速 CDN 網址 (upload.wikimedia.org)
      - 徹底解決 Special:FilePath 轉址限流 (429) 與 Referrer 阻擋問題
      - 單圖缺檔或載入失敗時，自動以關鍵字向 Wikimedia Commons 即時搜尋替代真實切片
      - 每張卡片附「🔄 換一張實拍」按鈕，可輪播多張不同來源之真實顯微照片練習！
   5. 燈箱放大縮放 (Zoom) + IndexedDB 本機 Ctrl+V / 選檔貼圖槽 (不上傳 GitHub)
   6. 英文精準拼字測驗引擎 (Strict Spelling Drill)
   ============================================================================ */
(function () {
  'use strict';

  const THEME_KEY = 'histo_atlas_theme_v1';
  const WIKI_CACHE_KEY = 'histo_wiki_cdn_cache_v3';
  const WIKI_API = 'https://commons.wikimedia.org/w/api.php';

  let toastEl = null;
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* -------------------- Theme Bridge -------------------- */
  let curTheme = 'dark';
  function updateThemeBtns() {
    document.querySelectorAll('[data-toggle-theme]').forEach(btn => {
      btn.textContent = curTheme === 'light' ? '☀️ 白底' : '🌙 黑底';
    });
  }
  function applyTheme(theme, notify) {
    curTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.classList.toggle('atlas-light', curTheme === 'light');
    updateThemeBtns();
    if (notify) {
      try { localStorage.setItem(THEME_KEY, curTheme); } catch (e) {}
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'HISTO_THEME_CHANGED', theme: curTheme }, '*');
      }
    }
  }
  window.addEventListener('message', e => {
    if (e.data && e.data.type === 'HISTO_SET_THEME') {
      applyTheme(e.data.theme, false);
    }
  });

  /* -------------------- IndexedDB Private Local Slide Overrides -------------------- */
  const DB_NAME = 'HistoAtlasCustomSlidesV1';
  const STORE = 'slides';
  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('No IndexedDB'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) {
          req.result.createObjectStore(STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function saveCustomImg(key, dataUrl) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  async function loadCustomImg(key) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readonly');
        const req = tx.objectStore(STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (e) { return null; }
  }
  async function deleteCustomImg(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  /* -------------------- Wikimedia CDN Cache & Live API Engine -------------------- */
  function readWikiCache() {
    try {
      const raw = JSON.parse(localStorage.getItem(WIKI_CACHE_KEY) || '{}');
      return (raw && typeof raw === 'object') ? raw : {};
    } catch (e) { return {}; }
  }
  function writeWikiCache(cache) {
    try {
      const keys = Object.keys(cache);
      if (keys.length > 260) {
        keys.slice(0, keys.length - 200).forEach(k => delete cache[k]);
      }
      localStorage.setItem(WIKI_CACHE_KEY, JSON.stringify(cache));
    } catch (e) {}
  }

  function normFileKey(fn) {
    return String(fn || '').replace(/^File:/i, '').replace(/ /g, '_').trim();
  }

  async function batchResolveWikiFiles(fileList) {
    const unique = Array.from(new Set(fileList.map(normFileKey).filter(Boolean)));
    const cache = readWikiCache();
    const result = {};
    const toFetch = [];

    unique.forEach(fn => {
      if (cache[fn] && cache[fn].url) result[fn] = cache[fn];
      else toFetch.push(fn);
    });

    // Fetch in chunks of 15 titles via single CORS request
    for (let i = 0; i < toFetch.length; i += 15) {
      const chunk = toFetch.slice(i, i + 15);
      const titles = chunk.map(fn => 'File:' + fn).join('|');
      const apiUrl = `${WIKI_API}?action=query&titles=${encodeURIComponent(titles)}&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&redirects=1&format=json&origin=*`;
      try {
        const res = await fetch(apiUrl);
        if (!res.ok) continue;
        const data = await res.json();
        const normMap = {};
        (data.query?.normalized || []).forEach(n => { normMap[n.to] = n.from; });
        (data.query?.redirects || []).forEach(r => { normMap[r.to] = normMap[r.from] || r.from; });

        const pages = data.query?.pages || {};
        Object.values(pages).forEach(p => {
          if (p.missing !== undefined || !p.imageinfo || !p.imageinfo[0]) return;
          const ii = p.imageinfo[0];
          const bestUrl = ii.thumburl || ii.url;
          if (!bestUrl) return;
          const origTitle = normMap[p.title] || p.title;
          const k1 = normFileKey(origTitle);
          const k2 = normFileKey(p.title);
          const entry = { url: bestUrl, fullUrl: ii.url, title: p.title };
          result[k1] = entry;
          result[k2] = entry;
          cache[k1] = entry;
          cache[k2] = entry;
        });
      } catch (e) {}
    }
    writeWikiCache(cache);
    return result;
  }

  async function searchWikiMicrographs(query) {
    const q = `${query} filetype:bitmap`;
    const apiUrl = `${WIKI_API}?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=10&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=900&format=json&origin=*`;
    try {
      const res = await fetch(apiUrl);
      if (!res.ok) return [];
      const data = await res.json();
      const pages = Object.values(data.query?.pages || {});
      const good = [];
      pages.sort((a, b) => (a.index || 99) - (b.index || 99));
      pages.forEach(p => {
        const ii = p.imageinfo && p.imageinfo[0];
        if (!ii) return;
        const mime = (ii.mime || '').toLowerCase();
        if (mime !== 'image/jpeg' && mime !== 'image/png') return;
        if ((ii.width || 0) < 280 || (ii.height || 0) < 200) return;
        const t = (p.title || '').toLowerCase();
        if (t.includes('diagram') || t.includes('scheme') || t.includes('icon') || t.includes('1885') || t.includes('1899') || t.includes('wellcome')) return;
        good.push({
          url: ii.thumburl || ii.url,
          fullUrl: ii.url,
          title: (p.title || '').replace(/^File:/i, '')
        });
      });
      return good;
    } catch (e) { return []; }
  }

  /* -------------------- Lightbox with Zoom -------------------- */
  let lb = null, lbImg = null, lbCap = null, lbZoom = 1;
  function ensureLightbox() {
    if (lb) return;
    lb = document.createElement('div');
    lb.className = 'lightbox-backdrop';
    lb.innerHTML = `
      <div class="lightbox-toolbar">
        <button type="button" class="btn btn-sm" id="lb-zout">－ 縮小</button>
        <button type="button" class="btn btn-sm" id="lb-zreset">100%</button>
        <button type="button" class="btn btn-sm" id="lb-zin">＋ 放大</button>
        <button type="button" class="btn btn-sm btn-rose" id="lb-close">✕ 關閉 (ESC)</button>
      </div>
      <div class="lightbox-stage"><img id="lb-img" referrerpolicy="no-referrer" alt="Histology slide preview" /></div>
      <div class="lightbox-caption" id="lb-cap"></div>
    `;
    document.body.appendChild(lb);
    lbImg = lb.querySelector('#lb-img');
    lbCap = lb.querySelector('#lb-cap');
    const setZ = (z) => {
      lbZoom = Math.max(0.6, Math.min(3.2, z));
      lbImg.style.transform = `scale(${lbZoom})`;
    };
    lb.querySelector('#lb-zin').addEventListener('click', () => setZ(lbZoom + 0.35));
    lb.querySelector('#lb-zout').addEventListener('click', () => setZ(lbZoom - 0.35));
    lb.querySelector('#lb-zreset').addEventListener('click', () => setZ(1));
    lb.querySelector('#lb-close').addEventListener('click', () => lb.classList.remove('open'));
    lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('open'); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('open')) lb.classList.remove('open'); });
  }
  function openLightbox(src, caption) {
    ensureLightbox();
    lbZoom = 1;
    lbImg.style.transform = 'scale(1)';
    lbImg.src = src;
    lbCap.textContent = caption || '';
    lb.classList.add('open');
  }

  /* -------------------- Smart Slide Gallery Init -------------------- */
  let armedCard = null;
  function readFileToDataUrl(file, cb) {
    const reader = new FileReader();
    reader.onload = () => cb(reader.result);
    reader.readAsDataURL(file);
  }

  async function initSlideGallery() {
    const cards = Array.from(document.querySelectorAll('.slide-card[data-slide-id]'));
    if (!cards.length) return;

    // Collect wiki files to batch-resolve in ONE request
    const wikiFilesNeeded = [];
    const cardStates = new Map();

    for (const card of cards) {
      const sid = card.dataset.slideId;
      const box = card.querySelector('.slide-img-box');
      const img = card.querySelector('.slide-img-box img');
      const creditEl = card.querySelector('.slide-credit');
      const wikiFile = card.dataset.wikiFile || '';
      const wikiQuery = card.dataset.wikiQuery || (card.querySelector('.slide-en')?.textContent + ' histology H&E');
      const title = card.querySelector('.slide-name')?.textContent || sid;
      const en = card.querySelector('.slide-en')?.textContent || '';

      if (img) {
        img.referrerPolicy = 'no-referrer';
        img.loading = 'eager';
      }

      const st = {
        sid, card, box, img, creditEl, title, en,
        wikiFile: normFileKey(wikiFile),
        wikiQuery,
        defaultUrl: '',
        altPool: [],
        altIdx: -1,
        autoHealTried: false,
        isCustom: false
      };
      cardStates.set(card, st);

      // Inject "🔄 換一張實拍" button if not already present
      const actions = card.querySelector('.slide-actions');
      if (actions && !actions.querySelector('[data-cycle-wiki]')) {
        const cycBtn = document.createElement('button');
        cycBtn.type = 'button';
        cycBtn.className = 'btn btn-sm btn-amber';
        cycBtn.dataset.cycleWiki = '1';
        cycBtn.textContent = '🔄 換一張實拍';
        cycBtn.title = '即時從 Wikimedia Commons 載入另一張不同視角的真實切片練習';
        const pasteBtn = actions.querySelector('[data-arm-paste]');
        if (pasteBtn) actions.insertBefore(cycBtn, pasteBtn);
        else actions.appendChild(cycBtn);
      }

      // Enhance fallback box with direct Wikimedia Commons search link
      const fb = card.querySelector('.slide-fallback');
      if (fb && !fb.querySelector('a')) {
        const link = document.createElement('a');
        link.className = 'btn btn-sm btn-cyan';
        link.target = '_blank';
        link.rel = 'noopener';
        link.href = `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(wikiQuery)}&title=Special:MediaSearch&type=image`;
        link.textContent = '🔎 開啟 Wikimedia 切片圖庫 ↗';
        fb.appendChild(link);
      }

      // Check local IndexedDB custom screenshot first
      const saved = await loadCustomImg(sid);
      if (saved && img) {
        st.isCustom = true;
        img.src = saved;
        box.classList.remove('img-failed', 'img-loading');
        card.classList.add('has-custom');
      } else {
        if (st.wikiFile) wikiFilesNeeded.push(st.wikiFile);
        if (box) box.classList.add('img-loading');
      }

      // Bind error/load handlers
      if (img) {
        img.addEventListener('load', () => {
          if (img.naturalWidth > 0) {
            box.classList.remove('img-loading', 'img-failed');
          }
        });
        img.addEventListener('error', async () => {
          if (st.isCustom) return;
          // Auto-heal via live Wikimedia search!
          if (!st.autoHealTried) {
            st.autoHealTried = true;
            box.classList.add('img-loading');
            box.classList.remove('img-failed');
            const hits = await searchWikiMicrographs(st.wikiQuery);
            if (hits.length) {
              st.altPool = hits;
              st.altIdx = 0;
              st.defaultUrl = hits[0].url;
              img.src = hits[0].url;
              if (st.creditEl) st.creditEl.textContent = `影像來源：Wikimedia Commons (${hits[0].title})`;
              return;
            }
          } else if (st.altPool.length > 1 && st.altIdx < st.altPool.length - 1) {
            st.altIdx++;
            img.src = st.altPool[st.altIdx].url;
            if (st.creditEl) st.creditEl.textContent = `影像來源：Wikimedia Commons (${st.altPool[st.altIdx].title})`;
            return;
          }
          box.classList.remove('img-loading');
          box.classList.add('img-failed');
        });
      }

      // Lightbox click
      if (box && img) {
        box.addEventListener('click', () => {
          if (!box.classList.contains('img-failed') && !box.classList.contains('img-loading') && img.src) {
            openLightbox(img.src, `${title} — ${en}`);
          }
        });
      }

      // Cycle Wikimedia real slides button
      const cycBtn = card.querySelector('[data-cycle-wiki]');
      if (cycBtn && img) {
        cycBtn.addEventListener('click', async () => {
          st.isCustom = false;
          card.classList.remove('has-custom');
          box.classList.add('img-loading');
          box.classList.remove('img-failed');
          if (!st.altPool.length) {
            showToast(`🔍 正在從 Wikimedia 搜尋更多「${title}」真實切片...`);
            st.altPool = await searchWikiMicrographs(st.wikiQuery);
          }
          if (!st.altPool.length) {
            box.classList.remove('img-loading');
            showToast('⚠️ 目前無網路或找不到其他實拍圖，可改用本機貼圖');
            return;
          }
          st.altIdx = (st.altIdx + 1) % st.altPool.length;
          const pick = st.altPool[st.altIdx];
          img.src = pick.url;
          if (st.creditEl) st.creditEl.textContent = `影像來源：Wikimedia Commons (${pick.title}) [${st.altIdx + 1}/${st.altPool.length}]`;
          showToast(`🖼️ 已切換第 ${st.altIdx + 1} / ${st.altPool.length} 張真實切片`);
        });
      }

      // Local File Upload
      const fileInp = card.querySelector('input[type="file"]');
      if (fileInp && img) {
        fileInp.addEventListener('change', e => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          readFileToDataUrl(f, async dataUrl => {
            st.isCustom = true;
            img.src = dataUrl;
            box.classList.remove('img-failed', 'img-loading');
            card.classList.add('has-custom');
            await saveCustomImg(sid, dataUrl);
            showToast(`✅ 已存於本機瀏覽器（不上傳 GitHub）：${title}`);
          });
        });
      }

      // Arm Ctrl+V paste
      const pasteBtn = card.querySelector('[data-arm-paste]');
      if (pasteBtn) {
        pasteBtn.addEventListener('click', () => {
          document.querySelectorAll('.slide-card.paste-armed').forEach(c => c.classList.remove('paste-armed'));
          armedCard = card;
          card.classList.add('paste-armed');
          showToast(`📋 已鎖定「${title}」，現在直接按 Ctrl+V / Cmd+V 貼上截圖即可！`);
        });
      }

      // Reset to default open-license micrograph
      const resetBtn = card.querySelector('[data-reset-img]');
      if (resetBtn && img) {
        resetBtn.addEventListener('click', async () => {
          await deleteCustomImg(sid);
          st.isCustom = false;
          card.classList.remove('has-custom');
          if (st.defaultUrl) {
            box.classList.add('img-loading');
            box.classList.remove('img-failed');
            img.src = st.defaultUrl;
            showToast(`↺ 已恢復預設公開切片：${title}`);
          } else {
            cycBtn && cycBtn.click();
          }
        });
      }
    }

    // Batch resolve all Wikimedia files in ONE single fast CORS request
    const resolvedMap = wikiFilesNeeded.length ? await batchResolveWikiFiles(wikiFilesNeeded) : {};

    for (const [card, st] of cardStates.entries()) {
      if (st.isCustom || !st.img) continue;
      const hit = st.wikiFile && resolvedMap[st.wikiFile];
      if (hit && hit.url) {
        st.defaultUrl = hit.url;
        st.img.src = hit.url;
      } else {
        // Trigger live auto-heal search immediately!
        st.autoHealTried = true;
        searchWikiMicrographs(st.wikiQuery).then(hits => {
          if (st.isCustom) return;
          if (hits.length) {
            st.altPool = hits;
            st.altIdx = 0;
            st.defaultUrl = hits[0].url;
            st.img.src = hits[0].url;
            if (st.creditEl) st.creditEl.textContent = `影像來源：Wikimedia Commons (${hits[0].title})`;
          } else {
            st.box.classList.remove('img-loading');
            st.box.classList.add('img-failed');
          }
        });
      }
    }

    // Global paste handler for armed slide card
    window.addEventListener('paste', e => {
      if (!armedCard) return;
      const items = (e.clipboardData || window.clipboardData)?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (!f) continue;
          const st = cardStates.get(armedCard);
          if (!st) return;
          readFileToDataUrl(f, async dataUrl => {
            st.isCustom = true;
            st.img.src = dataUrl;
            st.box.classList.remove('img-failed', 'img-loading');
            armedCard.classList.add('has-custom');
            armedCard.classList.remove('paste-armed');
            await saveCustomImg(st.sid, dataUrl);
            showToast(`✅ 截圖貼上完成（僅存於本機）：${st.title}`);
            armedCard = null;
          });
          e.preventDefault();
          break;
        }
      }
    });
  }

  /* -------------------- Tabs, Recall, Search -------------------- */
  function initTabs() {
    const btns = document.querySelectorAll('.tab-btn[data-tab]');
    const panels = document.querySelectorAll('.tab-panel');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.tab;
        btns.forEach(b => b.classList.toggle('active', b === btn));
        panels.forEach(p => p.classList.toggle('active', p.id === `tab-${t}`));
      });
    });
  }

  function initRecallMode() {
    const toggleBtn = document.querySelector('[data-toggle-recall]');
    if (!toggleBtn) return;
    toggleBtn.addEventListener('click', () => {
      const on = document.body.classList.toggle('recall-mode');
      toggleBtn.classList.toggle('active', on);
      toggleBtn.textContent = on ? '👁️ 遮罩：開' : '👁️ 背誦遮罩';
      if (!on) document.querySelectorAll('.recall.revealed').forEach(el => el.classList.remove('revealed'));
      showToast(on ? '已開啟背誦遮罩：點擊或滑過灰塊即可揭曉答案' : '已關閉背誦遮罩');
    });
    document.addEventListener('click', e => {
      if (!document.body.classList.contains('recall-mode')) return;
      const r = e.target.closest('.recall');
      if (r) r.classList.toggle('revealed');
    });
  }

  function initPageSearch() {
    const inp = document.querySelector('.page-search-input');
    const cnt = document.querySelector('.search-cnt');
    if (!inp) return;
    const targets = () => Array.from(document.querySelectorAll('[data-searchable]'));
    function run() {
      const q = (inp.value || '').trim().toLowerCase();
      const terms = q ? q.split(/\s+/).filter(Boolean) : [];
      const list = targets();
      let hits = 0;
      list.forEach(el => {
        const ok = !terms.length || terms.every(t => (el.textContent || '').toLowerCase().includes(t));
        el.classList.toggle('search-hidden', !ok);
        if (ok) hits++;
      });
      if (cnt) cnt.textContent = terms.length ? `${hits} / ${list.length}` : '';
    }
    inp.addEventListener('input', run);
  }

  /* -------------------- Strict English Spelling Drill -------------------- */
  function initSpellingDrill(containerId, terms) {
    const root = document.getElementById(containerId);
    if (!root || !Array.isArray(terms) || !terms.length) return;

    let queue = terms.map((_, i) => i);
    let pos = 0;
    let mastered = new Set();
    let missed = new Set();
    let onlyMissed = false;

    root.innerHTML = `
      <div class="drill-shell">
        <div class="drill-topbar">
          <div>
            <strong>⌨️ 實驗考英文精準拼字測驗（Strict Spelling Drill）</strong>
            <div style="font-size:12px;color:var(--text-sub);">模擬 E-learning 鍵盤手打零容錯規則：大小寫不拘，但字母與空格必須完全正確！</div>
          </div>
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
            <span class="drill-score" id="${containerId}-score">熟練 0 / ${terms.length}</span>
            <button type="button" class="btn btn-sm" id="${containerId}-shuffle">🔀 隨機洗牌</button>
            <button type="button" class="btn btn-sm btn-rose" id="${containerId}-missed">🎯 只練錯題 (0)</button>
          </div>
        </div>
        <div class="drill-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge b-cyan" id="${containerId}-idx">第 1 / ${terms.length} 題</span>
            <span class="badge b-amber" id="${containerId}-cat"></span>
          </div>
          <div class="drill-prompt-zh" id="${containerId}-zh"></div>
          <div class="drill-clue" id="${containerId}-clue"></div>
          <div class="drill-input-row">
            <input type="text" class="drill-input" id="${containerId}-input" placeholder="請輸入完整英文專有名詞（按 Enter 送出檢查）..." autocomplete="off" spellcheck="false" />
            <button type="button" class="btn btn-emerald" id="${containerId}-check">✓ 檢查拼字</button>
            <button type="button" class="btn" id="${containerId}-hint">💡 提示</button>
            <button type="button" class="btn btn-cyan" id="${containerId}-next">下一題 →</button>
          </div>
          <div class="drill-feedback" id="${containerId}-fb"></div>
        </div>
        <div>
          <div style="font-size:12.5px;font-weight:800;color:var(--text-sub);margin-bottom:8px;">📚 本章必背英文專有名詞庫（點擊任一詞卡立即跳至該題練習）</div>
          <div class="term-bank-grid" id="${containerId}-bank"></div>
        </div>
      </div>
    `;

    const elScore = document.getElementById(`${containerId}-score`);
    const elIdx = document.getElementById(`${containerId}-idx`);
    const elCat = document.getElementById(`${containerId}-cat`);
    const elZh = document.getElementById(`${containerId}-zh`);
    const elClue = document.getElementById(`${containerId}-clue`);
    const elInp = document.getElementById(`${containerId}-input`);
    const elFb = document.getElementById(`${containerId}-fb`);
    const elBank = document.getElementById(`${containerId}-bank`);
    const btnMissed = document.getElementById(`${containerId}-missed`);

    function norm(s) {
      return String(s || '').trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
    }
    function buildCharDiff(userStr, targetStr) {
      const u = norm(userStr), t = norm(targetStr);
      let out = '';
      const maxLen = Math.max(u.length, t.length);
      for (let i = 0; i < maxLen; i++) {
        const chU = u[i] || '', chT = t[i] || '';
        if (chU === chT) out += `<span class="diff-ok">${chU === ' ' ? '&nbsp;' : chU}</span>`;
        else out += `<span class="diff-bad">${chU ? (chU === ' ' ? '␣' : chU) : '·'}</span>`;
      }
      return out;
    }
    function renderBank() {
      elScore.textContent = `熟練 ${mastered.size} / ${terms.length}`;
      btnMissed.textContent = onlyMissed ? `↺ 回到全部題庫` : `🎯 只練錯題 (${missed.size})`;
      elBank.innerHTML = terms.map((t, i) => `
        <div class="term-chip ${mastered.has(i) ? 'mastered' : (missed.has(i) ? 'missed' : '')}" data-pick="${i}">
          <div class="en recall">${t.en}</div>
          <div class="zh">${t.zh}</div>
        </div>
      `).join('');
      elBank.querySelectorAll('[data-pick]').forEach(el => {
        el.addEventListener('click', () => {
          onlyMissed = false; queue = terms.map((_, i) => i); pos = Number(el.dataset.pick);
          renderQuestion(); elInp.focus();
        });
      });
    }
    function renderQuestion() {
      if (!queue.length) { onlyMissed = false; queue = terms.map((_, i) => i); pos = 0; }
      if (pos >= queue.length) pos = 0;
      const item = terms[queue[pos]];
      elIdx.textContent = `第 ${pos + 1} / ${queue.length} 題`;
      elCat.textContent = item.cat || '高頻必考詞';
      elZh.textContent = item.zh;
      elClue.textContent = `判讀線索：${item.clue}`;
      elInp.value = ''; elInp.classList.remove('ok', 'err');
      elFb.className = 'drill-feedback'; elFb.innerHTML = '';
      renderBank();
    }
    function checkAnswer() {
      const idx = queue[pos], item = terms[idx], val = elInp.value;
      if (!val.trim()) { elInp.focus(); return; }
      const accepted = [item.en].concat(item.alt || []);
      const isCorrect = accepted.some(a => norm(a) === norm(val));
      if (isCorrect) {
        mastered.add(idx); missed.delete(idx);
        elInp.classList.remove('err'); elInp.classList.add('ok');
        elFb.className = 'drill-feedback show ok';
        elFb.innerHTML = `✅ <strong>拼字 100% 正確！</strong>標準寫法：<code>${item.en}</code>` + (item.alt && item.alt.length ? `（亦接受：${item.alt.join(' / ')}）` : '');
      } else {
        missed.add(idx); mastered.delete(idx);
        elInp.classList.remove('ok'); elInp.classList.add('err');
        elFb.className = 'drill-feedback show err';
        elFb.innerHTML = `❌ <strong>拼字有誤！</strong>你的輸入逐字比對：${buildCharDiff(val, item.en)}<br/>正確拼法：<strong>${item.en}</strong>`;
      }
      renderBank();
    }

    document.getElementById(`${containerId}-check`).addEventListener('click', checkAnswer);
    elInp.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        if (elInp.classList.contains('ok')) { pos = (pos + 1) % queue.length; renderQuestion(); }
        else checkAnswer();
      }
    });
    document.getElementById(`${containerId}-next`).addEventListener('click', () => { pos = (pos + 1) % queue.length; renderQuestion(); elInp.focus(); });
    document.getElementById(`${containerId}-hint`).addEventListener('click', () => {
      const item = terms[queue[pos]];
      const masked = item.en.split(' ').map(w => w.length <= 2 ? w : w[0] + '_'.repeat(w.length - 2) + w[w.length - 1]).join('  ');
      elFb.className = 'drill-feedback show ok';
      elFb.innerHTML = `💡 <strong>字首與字尾提示：</strong><code>${masked}</code>（共 ${item.en.split(' ').length} 個英文單字）`;
    });
    document.getElementById(`${containerId}-shuffle`).addEventListener('click', () => {
      for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j], queue[i]]; }
      pos = 0; renderQuestion(); showToast('🔀 已隨機打亂題序');
    });
    btnMissed.addEventListener('click', () => {
      if (!onlyMissed) {
        if (!missed.size) { showToast('目前沒有錯題，繼續保持！'); return; }
        onlyMissed = true; queue = Array.from(missed); pos = 0; renderQuestion();
      } else {
        onlyMissed = false; queue = terms.map((_, i) => i); pos = 0; renderQuestion();
      }
    });
    renderQuestion();
  }

  /* -------------------- SVG Inspector & Cross-Iframe Nav -------------------- */
  function initSvgInspector(svgSelector, inspectorId, dataMap, defaultId) {
    const svg = document.querySelector(svgSelector);
    const panel = document.getElementById(inspectorId);
    if (!svg || !panel) return;
    const nodes = svg.querySelectorAll('.svg-node[data-node]');
    function select(id) {
      const d = dataMap[id] || dataMap[defaultId];
      if (!d) return;
      nodes.forEach(n => { const hit = n.dataset.node === id; n.classList.toggle('selected', hit); n.classList.toggle('dimmed', !hit); });
      panel.innerHTML = `
        <div>
          <span class="badge ${d.badgeClass || 'b-cyan'}">${d.tag || id}</span>
          <h3 class="inspector-title">${d.title}</h3>
          <div class="inspector-en">${d.en || ''}</div>
        </div>
        <div class="inspector-sec">
          <div class="inspector-lbl">🔬 低倍／高倍判讀特徵</div>
          <div class="inspector-txt">${d.clues}</div>
        </div>
        <div class="inspector-sec">
          <div class="inspector-lbl">⚡ 核心考點與必殺陷阱</div>
          <div class="inspector-txt">${d.trap}</div>
        </div>
        ${d.jump ? `<div class="inspector-sec"><button type="button" class="btn btn-cyan" data-jump-reg="${d.jump.reg}" data-jump-mod="${d.jump.mod}">🚀 前往「${d.jump.label}」章節 →</button></div>` : ''}
      `;
      panel.querySelectorAll('[data-jump-reg]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'HISTO_NAV', region: btn.dataset.jumpReg, mod: btn.dataset.jumpMod }, '*');
          else if (d.jump.href) window.open(d.jump.href, '_blank');
        });
      });
    }
    nodes.forEach(n => n.addEventListener('click', () => select(n.dataset.node)));
    select(defaultId);
  }

  function initNavButtons() {
    document.querySelectorAll('[data-histo-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [reg, mod] = btn.dataset.histoNav.split('/');
        if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'HISTO_NAV', region: reg, mod: mod }, '*');
        else if (btn.dataset.href) window.location.href = btn.dataset.href;
      });
    });
  }

  function boot() {
    try { applyTheme(localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark', false); } catch (e) { applyTheme('dark', false); }
    document.querySelectorAll('[data-toggle-theme]').forEach(btn => btn.addEventListener('click', () => applyTheme(curTheme === 'light' ? 'dark' : 'light', true)));
    initTabs();
    initRecallMode();
    initPageSearch();
    initSlideGallery();
    initNavButtons();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.HistoCore = { showToast, openLightbox, initSpellingDrill, initSvgInspector };
})();
