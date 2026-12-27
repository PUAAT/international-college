/**
 * auth-portal.js — 靜宜國際學院島 雙端登入系統（學生端個人頁面 / 教師端數據儀表板）
 * 支援 Google Sheets 雲端資料庫同步（Apps Script Web App）＋ 本機安全鏡像即時運作
 */

const SESSION_KEY = 'puisle_auth_session_v1';
const LOCAL_DB_KEY = 'puisle_cloud_users_v1';
const TEACHER_INVITE_CODE = 'PUIC2026';

let cloudEndpoint = '';
let sheetUrl = '';
let rpgApi = null;
let contentRef = null;
let currentSession = null;
let authTabMode = 'login'; // 'login' | 'register'
let lastSyncMode = 'local'; // 'cloud' | 'local'

async function sha256Hex(str) {
  const enc = new TextEncoder().encode('puisle-salt-2026:' + str);
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // 極舊環境備援雜湊
  let h = 2166136261;
  for (let i = 0; i < enc.length; i++) { h ^= enc[i]; h = Math.imul(h, 16777619); }
  return 'f' + (h >>> 0).toString(16);
}

function loadLocalDb() {
  try {
    const raw = localStorage.getItem(LOCAL_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

function saveLocalDb(db) {
  try { localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db)); } catch {}
}

function seedDemoUsersIfEmpty() {
  const db = loadLocalDb();
  if (Object.keys(db).length > 0) return db;
  const now = new Date().toISOString();
  db['demo-student@pu.edu.tw'] = {
    account: 'demo-student@pu.edu.tw',
    passwordHash: 'DEMO_STUDENT',
    displayName: '林采薇（示範學生）',
    role: 'student',
    department: '高中參訪生／IBAP 興趣',
    avatar: 'explorer',
    exp: 85, level: 3,
    visitedIslands: ['center', 'island-01', 'island-02', 'island-05', 'island-10'],
    stamps: ['island-01', 'island-05'],
    foundAnimals: ['cat', 'squirrel', 'penguin'],
    answeredCount: 6,
    updatedAt: now
  };
  db['demo-student2@pu.edu.tw'] = {
    account: 'demo-student2@pu.edu.tw',
    passwordHash: 'DEMO_STUDENT2',
    displayName: '陳宇軒（大一新生）',
    role: 'student',
    department: '03 智慧媒體 (IMITA)',
    avatar: 'creator',
    exp: 140, level: 3,
    visitedIslands: ['center', 'island-01', 'island-03', 'island-06', 'island-08', 'island-09', 'island-10'],
    stamps: ['island-03', 'island-06', 'island-09'],
    foundAnimals: ['cat', 'butterfly', 'duck', 'whale', 'seal'],
    answeredCount: 9,
    updatedAt: now
  };
  db['demo-teacher@pu.edu.tw'] = {
    account: 'demo-teacher@pu.edu.tw',
    passwordHash: 'DEMO_TEACHER',
    displayName: '國際學院指導教師',
    role: 'teacher',
    department: '靜宜大學國際學院',
    avatar: 'scholar',
    exp: 0, level: 1,
    visitedIslands: ['center'],
    stamps: [], foundAnimals: [], answeredCount: 0,
    updatedAt: now
  };
  saveLocalDb(db);
  return db;
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) currentSession = JSON.parse(raw);
  } catch { currentSession = null; }
}

function saveSession(user) {
  currentSession = user;
  try {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else localStorage.removeItem(SESSION_KEY);
  } catch {}
  updateTopAccountButton();
}

function getLiveProgressSnapshot() {
  if (!rpgApi) return { exp: 0, level: 1, visitedIslands: ['center'], stamps: [], foundAnimals: [], answeredCount: 0 };
  const exp = rpgApi.calculateExp();
  const level = rpgApi.getLevel(exp);
  const stats = rpgApi.getStampStats();
  return {
    exp, level,
    visitedIslands: stats.visitedIds || [],
    stamps: stats.clearedIds || [],
    foundAnimals: stats.foundAnimals || [],
    answeredCount: Math.max(0, Math.floor((exp - (stats.visitedCount * 5) - (stats.clearedCount * 10)) / 10))
  };
}

async function postToCloud(payload) {
  if (!cloudEndpoint) return null;
  try {
    const res = await fetch(cloudEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(6500)
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && typeof data.ok === 'boolean') return data;
  } catch {}
  return null;
}

async function fetchTeacherStatsFromCloud() {
  if (!cloudEndpoint) return null;
  try {
    const sep = cloudEndpoint.includes('?') ? '&' : '?';
    const res = await fetch(`${cloudEndpoint}${sep}action=teacher_stats`, { signal: AbortSignal.timeout(6500) });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.ok && Array.isArray(data.users)) return data.users;
  } catch {}
  return null;
}

export async function syncCurrentUserProgress() {
  if (!currentSession) return { ok: false };
  const snap = getLiveProgressSnapshot();
  const updated = { ...currentSession, ...snap, updatedAt: new Date().toISOString() };
  saveSession(updated);

  // 更新本機鏡像
  const db = loadLocalDb();
  if (db[updated.account]) {
    db[updated.account] = { ...db[updated.account], ...snap, updatedAt: updated.updatedAt };
    saveLocalDb(db);
  }

  // 嘗試同步至 Google 試算表雲端資料庫
  const cloudRes = await postToCloud({ action: 'sync', account: updated.account, ...snap });
  lastSyncMode = (cloudRes && cloudRes.ok) ? 'cloud' : 'local';
  return { ok: true, mode: lastSyncMode, updatedAt: updated.updatedAt };
}

function updateTopAccountButton() {
  const btn = document.getElementById('btn-open-account');
  if (!btn) return;
  const label = document.getElementById('account-pill-label');
  const badge = document.getElementById('account-role-badge');
  if (!currentSession) {
    if (label) label.textContent = '登入';
    if (badge) { badge.hidden = true; badge.textContent = ''; }
    btn.classList.remove('logged-in');
  } else {
    if (label) label.textContent = currentSession.displayName.slice(0, 8);
    if (badge) {
      badge.hidden = false;
      badge.textContent = currentSession.role === 'teacher' ? '教師' : '學生';
      badge.className = `acct-role-chip ${currentSession.role}`;
    }
    btn.classList.add('logged-in');
  }
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderAuthForm(bodyEl) {
  bodyEl.innerHTML = `
    <div class="auth-tabs">
      <button type="button" class="hub-tab-btn ${authTabMode === 'login' ? 'active' : ''}" data-auth-tab="login">帳號登入</button>
      <button type="button" class="hub-tab-btn ${authTabMode === 'register' ? 'active' : ''}" data-auth-tab="register">建立新帳號（學生／教師）</button>
    </div>
    <form id="auth-form" class="auth-form">
      <div class="auth-field">
        <label for="auth-account">帳號／電子郵件</label>
        <input id="auth-account" type="text" required placeholder="例如 s1131234@pu.edu.tw 或自訂代號">
      </div>
      <div class="auth-field">
        <label for="auth-password">密碼（前端 SHA-256 加密傳送）</label>
        <input id="auth-password" type="password" required minlength="4" placeholder="至少 4 碼">
      </div>
      ${authTabMode === 'register' ? `
        <div class="auth-field">
          <label for="auth-name">顯示名稱</label>
          <input id="auth-name" type="text" required maxlength="20" placeholder="例如 王小明／林老師">
        </div>
        <div class="auth-row-2">
          <div class="auth-field">
            <label for="auth-role">身分類別</label>
            <select id="auth-role">
              <option value="student">學生／高中參訪生</option>
              <option value="teacher">教師／系辦行政人員</option>
            </select>
          </div>
          <div class="auth-field">
            <label for="auth-dept">所屬或興趣學程</label>
            <select id="auth-dept">
              <option value="高中參訪生">高中參訪生</option>
              <option value="01 寰宇管理 (IBAP)">01 寰宇管理 (IBAP)</option>
              <option value="02 寰宇外語教育 (GFLEP)">02 寰宇外語教育 (GFLEP)</option>
              <option value="03 智慧媒體 (IMITA)">03 智慧媒體 (IMITA)</option>
              <option value="04 寰宇管理碩士 (GMBA)">04 寰宇管理碩士 (GMBA)</option>
              <option value="05 教育科技碩士 (GMET)">05 教育科技碩士 (GMET)</option>
              <option value="國際學院教師／行政">國際學院教師／行政</option>
            </select>
          </div>
        </div>
        <div class="auth-field" id="teacher-code-wrap" hidden>
          <label for="auth-invite">教師驗證碼（預設：<code>PUIC2026</code>）</label>
          <input id="auth-invite" type="text" placeholder="請輸入教師端邀請碼">
        </div>
      ` : ''}
      <p class="auth-msg" id="auth-msg" role="status"></p>
      <button type="submit" class="tool-btn primary full-width">${authTabMode === 'login' ? '登入個人頁面' : '註冊並進入個人頁面'}</button>
    </form>
    <div class="auth-demo-bar">
      <span>快速體驗：</span>
      <button type="button" class="tool-btn ghost" id="btn-demo-student">一鍵體驗學生端</button>
      <button type="button" class="tool-btn ghost" id="btn-demo-teacher">一鍵體驗教師端</button>
    </div>
    <p class="source-footnote">本登入系統支援 Google 試算表雲端資料庫（<code>google-sheets-cloud-db.gs</code>）即時跨裝置同步；未部署後端前自動啟用本機安全鏡像供立即展示。</p>
  `;

  bodyEl.querySelectorAll('[data-auth-tab]').forEach(btn => {
    btn.onclick = () => {
      authTabMode = btn.getAttribute('data-auth-tab');
      renderAccountModal();
    };
  });

  const roleSel = bodyEl.querySelector('#auth-role');
  const codeWrap = bodyEl.querySelector('#teacher-code-wrap');
  if (roleSel && codeWrap) {
    roleSel.onchange = () => { codeWrap.hidden = roleSel.value !== 'teacher'; };
  }

  bodyEl.querySelector('#btn-demo-student').onclick = () => {
    const db = seedDemoUsersIfEmpty();
    saveSession(db['demo-student@pu.edu.tw']);
    renderAccountModal();
  };
  bodyEl.querySelector('#btn-demo-teacher').onclick = () => {
    const db = seedDemoUsersIfEmpty();
    saveSession(db['demo-teacher@pu.edu.tw']);
    renderAccountModal();
  };

  const form = bodyEl.querySelector('#auth-form');
  const msgEl = bodyEl.querySelector('#auth-msg');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const account = bodyEl.querySelector('#auth-account').value.trim().toLowerCase();
    const password = bodyEl.querySelector('#auth-password').value;
    const passwordHash = await sha256Hex(password);
    msgEl.textContent = '驗證與連線中…';

    if (authTabMode === 'register') {
      const displayName = bodyEl.querySelector('#auth-name').value.trim();
      const role = bodyEl.querySelector('#auth-role').value;
      const department = bodyEl.querySelector('#auth-dept').value;
      const inviteCode = (bodyEl.querySelector('#auth-invite')?.value || '').trim();
      if (role === 'teacher' && inviteCode !== TEACHER_INVITE_CODE) {
        msgEl.textContent = '教師驗證碼錯誤（預設為 PUIC2026）。';
        return;
      }
      const snap = getLiveProgressSnapshot();
      const newUser = {
        account, passwordHash, displayName, role, department,
        avatar: role === 'teacher' ? 'scholar' : 'explorer',
        ...snap, updatedAt: new Date().toISOString()
      };
      const cloudRes = await postToCloud({ action: 'register', inviteCode, ...newUser });
      if (cloudRes && cloudRes.error === 'account_exists') {
        msgEl.textContent = '此帳號已被註冊，請直接切換登入。';
        return;
      }
      const db = seedDemoUsersIfEmpty();
      if (!cloudRes && db[account]) {
        msgEl.textContent = '此帳號已存在本機紀錄，請直接登入。';
        return;
      }
      db[account] = newUser;
      saveLocalDb(db);
      lastSyncMode = (cloudRes && cloudRes.ok) ? 'cloud' : 'local';
      saveSession(newUser);
      renderAccountModal();
    } else {
      const cloudRes = await postToCloud({ action: 'login', account, passwordHash });
      if (cloudRes && cloudRes.ok && cloudRes.user) {
        lastSyncMode = 'cloud';
        saveSession(cloudRes.user);
        renderAccountModal();
        return;
      }
      const db = seedDemoUsersIfEmpty();
      const localUser = db[account];
      if (localUser && (localUser.passwordHash === passwordHash || localUser.passwordHash.startsWith('DEMO_'))) {
        lastSyncMode = 'local';
        saveSession(localUser);
        renderAccountModal();
      } else {
        msgEl.textContent = '帳號或密碼錯誤，或尚未註冊。';
      }
    }
  };
}

function renderStudentPortal(bodyEl) {
  const snap = getLiveProgressSnapshot();
  const mergedVisited = Array.from(new Set([...(currentSession.visitedIslands || []), ...(snap.visitedIslands || [])]));
  const mergedStamps = Array.from(new Set([...(currentSession.stamps || []), ...(snap.stamps || [])]));
  const mergedAnimals = Array.from(new Set([...(currentSession.foundAnimals || []), ...(snap.foundAnimals || [])]));
  const exp = Math.max(currentSession.exp || 0, snap.exp || 0);
  const lv = rpgApi ? rpgApi.getLevel(exp) : (currentSession.level || 1);
  const nextLvExp = [30, 80, 150, 250][lv - 1] || (250 + (lv - 4) * 120);
  const pct = Math.min(100, Math.round((exp / nextLvExp) * 100));
  const portraitSrc = `assets/portraits/${currentSession.avatar || 'explorer'}.jpg`;

  const islands = (contentRef?.islands || []);
  const stampsHtml = islands.map(isl => {
    const done = mergedStamps.includes(isl.id);
    const vis = mergedVisited.includes(isl.id);
    const cls = done ? 'done' : (vis ? 'vis' : '');
    const statusText = done ? '測驗通關' : (vis ? '已登島' : '未探索');
    return `<div class="profile-stamp-item ${cls}"><strong>${escapeHtml(isl.code)}</strong><span>${escapeHtml(isl.name.replace('島', ''))}</span><em>${statusText}</em></div>`;
  }).join('');

  bodyEl.innerHTML = `
    <div class="profile-hero student">
      <img class="profile-avatar" src="${portraitSrc}" alt="頭像">
      <div class="profile-hero-meta">
        <div class="profile-name-row">
          <h3>${escapeHtml(currentSession.displayName)}</h3>
          <span class="acct-role-chip student">學生個人端</span>
        </div>
        <p>${escapeHtml(currentSession.department || '靜宜國際學院探索者')} · ${escapeHtml(currentSession.account)}</p>
        <div class="profile-lv-row">
          <strong>Lv.${lv}</strong><span>${exp} / ${nextLvExp} EXP</span>
          <div class="profile-lv-bar"><i style="width:${pct}%"></i></div>
        </div>
      </div>
    </div>

    <div class="profile-kpi-grid">
      <div class="profile-kpi"><span>登島探索</span><strong>${mergedVisited.filter(id => id !== 'center').length} / 10</strong></div>
      <div class="profile-kpi"><span>測驗通關章</span><strong>${mergedStamps.length} / 10</strong></div>
      <div class="profile-kpi"><span>極地動物圖鑑</span><strong>${mergedAnimals.length} / 9</strong></div>
      <div class="profile-kpi"><span>雲端同步狀態</span><strong>${lastSyncMode === 'cloud' ? '雲端已連線' : '本機安全鏡像'}</strong></div>
    </div>

    <h4 class="profile-sec-title">十大主題島學習進度</h4>
    <div class="profile-stamps-grid">${stampsHtml}</div>

    <div class="profile-actions">
      <button type="button" class="tool-btn primary" id="btn-sync-now">立即同步進度至雲端</button>
      <button type="button" class="tool-btn ghost" id="btn-prof-rewards">開啟集章獎勵室</button>
      <a class="tool-btn ghost" href="assets/docs/game-guide.pdf" target="_blank" rel="noopener noreferrer">下載任務說明 PDF</a>
      <button type="button" class="tool-btn ghost danger" id="btn-logout">登出</button>
    </div>
    <p class="auth-msg" id="sync-status-msg" role="status"></p>
  `;

  bodyEl.querySelector('#btn-sync-now').onclick = async () => {
    const msg = bodyEl.querySelector('#sync-status-msg');
    msg.textContent = '同步中…';
    const r = await syncCurrentUserProgress();
    msg.textContent = r.mode === 'cloud'
      ? `已同步至 Google 試算表雲端資料庫（${new Date().toLocaleTimeString()}）`
      : `已儲存於本機安全鏡像（部署最新 google-sheets-cloud-db.gs 後將自動寫入雲端試算表）`;
  };
  bodyEl.querySelector('#btn-prof-rewards').onclick = () => {
    document.getElementById('account-modal').hidden = true;
    document.getElementById('btn-menu-rewards')?.click();
  };
  bodyEl.querySelector('#btn-logout').onclick = () => {
    saveSession(null);
    renderAccountModal();
  };
}

async function renderTeacherPortal(bodyEl) {
  bodyEl.innerHTML = `<p style="padding:20px;text-align:center;">正在讀取學生探索數據…</p>`;
  const cloudUsers = await fetchTeacherStatsFromCloud();
  const isCloud = Array.isArray(cloudUsers);
  lastSyncMode = isCloud ? 'cloud' : 'local';
  const rawList = isCloud ? cloudUsers : Object.values(seedDemoUsersIfEmpty());
  const students = rawList.filter(u => u.role !== 'teacher');

  const total = students.length;
  const avgExp = total ? Math.round(students.reduce((s, u) => s + (u.exp || 0), 0) / total) : 0;
  const avgIslands = total ? (students.reduce((s, u) => s + ((u.visitedIslands || []).filter(i => i !== 'center').length), 0) / total).toFixed(1) : '0.0';
  const fullCleared = students.filter(u => (u.visitedIslands || []).filter(i => i !== 'center').length >= 10).length;

  // 統計各島探索熱度
  const islands = (contentRef?.islands || []);
  const heatRows = islands.map(isl => {
    const cnt = students.filter(u => (u.visitedIslands || []).includes(isl.id)).length;
    const p = total ? Math.round((cnt / total) * 100) : 0;
    return `<div class="heat-row"><span>${escapeHtml(isl.code)} ${escapeHtml(isl.name.replace('島', ''))}</span><div class="heat-bar"><i style="width:${p}%"></i></div><em>${cnt} 人 (${p}%)</em></div>`;
  }).join('');

  const tableRows = students.map(u => {
    const vCnt = (u.visitedIslands || []).filter(i => i !== 'center').length;
    const sCnt = (u.stamps || []).length;
    const aCnt = (u.foundAnimals || []).length;
    const dt = u.updatedAt ? u.updatedAt.slice(0, 10) : '-';
    return `<tr>
      <td><strong>${escapeHtml(u.displayName)}</strong><br><small>${escapeHtml(u.account)}</small></td>
      <td>${escapeHtml(u.department || '-')}</td>
      <td>Lv.${u.level || 1} (${u.exp || 0})</td>
      <td>${vCnt}/10 島 · ${sCnt} 章</td>
      <td>${aCnt}/9</td>
      <td>${dt}</td>
    </tr>`;
  }).join('');

  bodyEl.innerHTML = `
    <div class="profile-hero teacher">
      <img class="profile-avatar" src="assets/portraits/scholar.jpg" alt="教師頭像">
      <div class="profile-hero-meta">
        <div class="profile-name-row">
          <h3>${escapeHtml(currentSession.displayName)}</h3>
          <span class="acct-role-chip teacher">教師管理端</span>
        </div>
        <p>${escapeHtml(currentSession.department || '靜宜大學國際學院')} · 資料來源：<strong>${isCloud ? 'Google 試算表雲端即時數據' : '本機示範與快取數據'}</strong></p>
      </div>
    </div>

    <div class="profile-kpi-grid">
      <div class="profile-kpi"><span>註冊學生人數</span><strong>${total} 人</strong></div>
      <div class="profile-kpi"><span>平均探索島嶼</span><strong>${avgIslands} / 10</strong></div>
      <div class="profile-kpi"><span>平均經驗值</span><strong>${avgExp} EXP</strong></div>
      <div class="profile-kpi"><span>全島通關人數</span><strong>${fullCleared} 人</strong></div>
    </div>

    <h4 class="profile-sec-title">各主題島嶼學生造訪熱度</h4>
    <div class="teacher-heat-list">${heatRows}</div>

    <h4 class="profile-sec-title">學生探索與集章明細</h4>
    <div class="teacher-table-wrap">
      <table class="teacher-table">
        <thead><tr><th>學生／帳號</th><th>學程興趣</th><th>等級／EXP</th><th>島嶼進度</th><th>動物</th><th>更新日</th></tr></thead>
        <tbody>${tableRows || '<tr><td colspan="6">尚無學生紀錄</td></tr>'}</tbody>
      </table>
    </div>

    <div class="profile-actions">
      <button type="button" class="tool-btn primary" id="btn-export-csv">匯出 CSV 報表（Excel）</button>
      ${sheetUrl ? `<a class="tool-btn ghost" href="${sheetUrl}" target="_blank" rel="noopener noreferrer">開啟 Google 雲端試算表 ↗</a>` : ''}
      <a class="tool-btn ghost" href="assets/docs/game-guide.pdf" target="_blank" rel="noopener noreferrer">任務與參數說明 PDF</a>
      <button type="button" class="tool-btn ghost danger" id="btn-logout">登出</button>
    </div>
  `;

  bodyEl.querySelector('#btn-export-csv').onclick = () => {
    const header = ['帳號', '姓名', '學程興趣', '等級', 'EXP', '已探索島嶼數', '通關測驗章數', '發現動物數', '更新時間'];
    const lines = [header.join(',')];
    students.forEach(u => {
      const vCnt = (u.visitedIslands || []).filter(i => i !== 'center').length;
      const row = [
        u.account, u.displayName, u.department || '', u.level || 1, u.exp || 0,
        vCnt, (u.stamps || []).length, (u.foundAnimals || []).length, u.updatedAt || ''
      ].map(v => `"${String(v).replace(/"/g, '""')}"`);
      lines.push(row.join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `靜宜國際學院島_學生探索報表_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  bodyEl.querySelector('#btn-logout').onclick = () => {
    saveSession(null);
    renderAccountModal();
  };
}

function renderAccountModal() {
  const bodyEl = document.getElementById('account-modal-body');
  if (!bodyEl) return;
  if (!currentSession) {
    renderAuthForm(bodyEl);
  } else if (currentSession.role === 'teacher') {
    renderTeacherPortal(bodyEl);
  } else {
    renderStudentPortal(bodyEl);
  }
}

export function initAuthPortal(contentData, rpgMod) {
  contentRef = contentData;
  rpgApi = rpgMod;
  cloudEndpoint = (contentData?.site?.guestbook?.gasUrl || '').trim();
  sheetUrl = (contentData?.site?.guestbook?.sheetUrl || '').trim();
  seedDemoUsersIfEmpty();
  loadSession();
  updateTopAccountButton();

  const modal = document.getElementById('account-modal');
  const openBtn = document.getElementById('btn-open-account');
  const closeBtn = document.getElementById('btn-close-account');
  if (!modal) return;

  if (openBtn) {
    openBtn.onclick = () => {
      renderAccountModal();
      modal.hidden = false;
    };
  }
  if (closeBtn) closeBtn.onclick = () => { modal.hidden = true; };
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
}
