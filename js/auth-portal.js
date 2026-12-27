/**
 * auth-portal.js — 靜宜國際學院島 Supabase 雲端雙端登入系統（學生個人端 / 教師管理儀表板）
 * 正式串接 Supabase Cloud PostgreSQL + Auth + RLS（ap-northeast-1 東京節點）
 */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/+esm';

const SUPABASE_URL = 'https://bssrvlqoreyjzymvryjz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_UTlk68cuT6uHS-08yf9Slg_ioAqouRO';
const PENDING_REG_KEY = 'puisle_sb_pending_reg_v1';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

let rpgApi = null;
let contentRef = null;
let sheetUrl = '';
let currentProfile = null; // 來自 Supabase public.profiles（或快速體驗示範模式）
let isDemoMode = false;
let authTabMode = 'login';

const DEMO_USERS = [
  {
    id: 'demo-s1', email: 'explorer01@example.com', display_name: '林采薇（示範學生）',
    role: 'student', department: '高中參訪生／BIBA 興趣', avatar: 'explorer',
    exp: 85, level: 3, visited_islands: ['center', 'island-01', 'island-02', 'island-05', 'island-10'],
    stamps: ['island-01', 'island-05'], found_animals: ['cat', 'squirrel', 'penguin'],
    answered_count: 6, updated_at: new Date().toISOString()
  },
  {
    id: 'demo-s2', email: 'explorer02@example.com', display_name: '陳宇軒（大一新生）',
    role: 'student', department: '03 智慧媒體 (IMITA)', avatar: 'creator',
    exp: 140, level: 3, visited_islands: ['center', 'island-01', 'island-03', 'island-06', 'island-08', 'island-09', 'island-10'],
    stamps: ['island-03', 'island-06', 'island-09'], found_animals: ['cat', 'butterfly', 'duck', 'whale', 'seal'],
    answered_count: 9, updated_at: new Date().toISOString()
  },
  {
    id: 'demo-t1', email: 'faculty@example.com', display_name: '國際學院指導教師（示範）',
    role: 'teacher', department: '靜宜大學國際學院', avatar: 'scholar',
    exp: 0, level: 1, visited_islands: ['center'], stamps: [], found_animals: [],
    answered_count: 0, updated_at: new Date().toISOString()
  }
];

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function getLiveProgressSnapshot() {
  if (!rpgApi) return { exp: 0, level: 1, visited_islands: ['center'], stamps: [], found_animals: [], answered_count: 0 };
  const exp = rpgApi.calculateExp();
  const level = rpgApi.getLevel(exp);
  const stats = rpgApi.getStampStats();
  return {
    exp, level,
    visited_islands: stats.visitedIds || [],
    stamps: stats.clearedIds || [],
    found_animals: stats.foundAnimals || [],
    answered_count: Math.max(0, Math.floor((exp - (stats.visitedCount * 5) - (stats.clearedCount * 10)) / 10))
  };
}

function updateTopAccountButton() {
  const btn = document.getElementById('btn-open-account');
  if (!btn) return;
  const label = document.getElementById('account-pill-label');
  const badge = document.getElementById('account-role-badge');
  if (!currentProfile) {
    if (label) label.textContent = '登入';
    if (badge) { badge.hidden = true; badge.textContent = ''; }
    btn.classList.remove('logged-in');
  } else {
    if (label) label.textContent = (currentProfile.display_name || '會員').slice(0, 8);
    if (badge) {
      badge.hidden = false;
      badge.textContent = currentProfile.role === 'teacher' ? '教師' : '學生';
      badge.className = `acct-role-chip ${currentProfile.role}`;
    }
    btn.classList.add('logged-in');
  }
}

async function ensureSupabaseProfile(authUser, fallbackMeta = null) {
  const { data: existing } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (existing) return existing;

  let pending = fallbackMeta;
  if (!pending) {
    try {
      const raw = localStorage.getItem(PENDING_REG_KEY);
      if (raw) pending = JSON.parse(raw);
    } catch {}
  }

  const snap = getLiveProgressSnapshot();
  const insertRow = {
    id: authUser.id,
    email: authUser.email || '',
    display_name: (pending?.displayName || (authUser.email || '方濟旅人').split('@')[0]).slice(0, 24),
    role: 'student',
    department: pending?.department || '靜宜國際學院探索者',
    avatar: pending?.role === 'teacher' ? 'scholar' : 'explorer',
    ...snap,
    updated_at: new Date().toISOString()
  };

  await supabase.from('profiles').insert(insertRow);

  // 若為教師註冊，透過後端 Postgres RPC 驗證教師邀請碼（防前端竄改權限）
  if (pending?.role === 'teacher' && pending?.inviteCode) {
    await supabase.rpc('verify_teacher_code', { invite_code: pending.inviteCode });
  }
  try { localStorage.removeItem(PENDING_REG_KEY); } catch {}

  const { data: fresh } = await supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
  return fresh || insertRow;
}

export async function syncCurrentUserProgress() {
  if (!currentProfile) return { ok: false };
  const snap = getLiveProgressSnapshot();
  const merged = {
    exp: Math.max(currentProfile.exp || 0, snap.exp || 0),
    level: Math.max(currentProfile.level || 1, snap.level || 1),
    visited_islands: Array.from(new Set([...(currentProfile.visited_islands || []), ...(snap.visited_islands || [])])),
    stamps: Array.from(new Set([...(currentProfile.stamps || []), ...(snap.stamps || [])])),
    found_animals: Array.from(new Set([...(currentProfile.found_animals || []), ...(snap.found_animals || [])])),
    answered_count: Math.max(currentProfile.answered_count || 0, snap.answered_count || 0),
    updated_at: new Date().toISOString()
  };
  currentProfile = { ...currentProfile, ...merged };

  if (isDemoMode) return { ok: true, mode: 'demo' };

  const { error } = await supabase
    .from('profiles')
    .update(merged)
    .eq('id', currentProfile.id);

  if (error) return { ok: false, error: error.message };
  return { ok: true, mode: 'supabase' };
}

function renderAuthForm(bodyEl) {
  bodyEl.innerHTML = `
    <div class="auth-tabs">
      <button type="button" class="hub-tab-btn ${authTabMode === 'login' ? 'active' : ''}" data-auth-tab="login">帳號登入</button>
      <button type="button" class="hub-tab-btn ${authTabMode === 'register' ? 'active' : ''}" data-auth-tab="register">建立雲端帳號（學生／教師）</button>
    </div>
    <form id="auth-form" class="auth-form">
      <div class="auth-field">
        <label for="auth-email">電子郵件 Email</label>
        <input id="auth-email" type="email" required placeholder="例如 name@example.com">
      </div>
      <div class="auth-field">
        <label for="auth-password">密碼（至少 6 碼）</label>
        <input id="auth-password" type="password" required minlength="6" placeholder="請輸入至少 6 碼密碼">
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
              <option value="01 寰宇管理 (BIBA)">01 寰宇管理 (BIBA)</option>
              <option value="02 寰宇外語教育 (GFLEP)">02 寰宇外語教育 (GFLEP)</option>
              <option value="03 智慧媒體 (IMITA)">03 智慧媒體 (IMITA)</option>
              <option value="04 寰宇管理碩士 (GMBA)">04 寰宇管理碩士 (GMBA)</option>
              <option value="05 教育科技碩士 (GMET)">05 教育科技碩士 (GMET)</option>
              <option value="國際學院教師／行政">國際學院教師／行政</option>
            </select>
          </div>
        </div>
        <div class="auth-field" id="teacher-code-wrap" hidden>
          <label for="auth-invite">教師端邀請碼</label>
          <input id="auth-invite" type="password" placeholder="請輸入系辦提供之教師邀請碼">
        </div>
      ` : ''}
      <p class="auth-msg" id="auth-msg" role="status"></p>
      <button type="submit" class="tool-btn primary full-width">${authTabMode === 'login' ? '登入雲端個人頁面' : '註冊 Supabase 雲端帳號'}</button>
    </form>
    <div class="auth-demo-bar">
      <span>免註冊預覽：</span>
      <button type="button" class="tool-btn ghost" id="btn-demo-student">一鍵體驗學生端</button>
      <button type="button" class="tool-btn ghost" id="btn-demo-teacher">一鍵體驗教師端</button>
    </div>
    <p class="source-footnote">後端由 <strong>Supabase Cloud PostgreSQL（東京節點）</strong> 提供即時認證、列級安全保護（RLS）與跨裝置同步。</p>
  `;

  bodyEl.querySelectorAll('[data-auth-tab]').forEach(btn => {
    btn.onclick = () => { authTabMode = btn.getAttribute('data-auth-tab'); renderAccountModal(); };
  });

  const roleSel = bodyEl.querySelector('#auth-role');
  const codeWrap = bodyEl.querySelector('#teacher-code-wrap');
  if (roleSel && codeWrap) {
    roleSel.onchange = () => { codeWrap.hidden = roleSel.value !== 'teacher'; };
  }

  bodyEl.querySelector('#btn-demo-student').onclick = () => {
    isDemoMode = true;
    currentProfile = { ...DEMO_USERS[0] };
    updateTopAccountButton();
    renderAccountModal();
  };
  bodyEl.querySelector('#btn-demo-teacher').onclick = () => {
    isDemoMode = true;
    currentProfile = { ...DEMO_USERS[2] };
    updateTopAccountButton();
    renderAccountModal();
  };

  const form = bodyEl.querySelector('#auth-form');
  const msgEl = bodyEl.querySelector('#auth-msg');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const email = bodyEl.querySelector('#auth-email').value.trim().toLowerCase();
    const password = bodyEl.querySelector('#auth-password').value;
    msgEl.textContent = '連線 Supabase 雲端驗證中…';

    if (authTabMode === 'register') {
      const displayName = bodyEl.querySelector('#auth-name').value.trim();
      const role = bodyEl.querySelector('#auth-role').value;
      const department = bodyEl.querySelector('#auth-dept').value;
      const inviteCode = (bodyEl.querySelector('#auth-invite')?.value || '').trim();
      const meta = { displayName, role, department, inviteCode };
      try { localStorage.setItem(PENDING_REG_KEY, JSON.stringify(meta)); } catch {}

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: 'https://puaat.github.io/international-college/' }
      });
      if (error) {
        msgEl.textContent = `註冊失敗：${error.message}`;
        return;
      }
      if (data.session && data.user) {
        isDemoMode = false;
        currentProfile = await ensureSupabaseProfile(data.user, meta);
        updateTopAccountButton();
        renderAccountModal();
      } else {
        msgEl.textContent = `已寄出驗證信至 ${email}，請點擊信中連結啟用帳號後再回來登入！`;
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        msgEl.textContent = `登入失敗：帳號或密碼錯誤（若剛註冊請先點擊驗證信）。`;
        return;
      }
      isDemoMode = false;
      currentProfile = await ensureSupabaseProfile(data.user);
      updateTopAccountButton();
      renderAccountModal();
    }
  };
}

function renderStudentPortal(bodyEl) {
  const snap = getLiveProgressSnapshot();
  const mergedVisited = Array.from(new Set([...(currentProfile.visited_islands || []), ...(snap.visited_islands || [])]));
  const mergedStamps = Array.from(new Set([...(currentProfile.stamps || []), ...(snap.stamps || [])]));
  const mergedAnimals = Array.from(new Set([...(currentProfile.found_animals || []), ...(snap.found_animals || [])]));
  const exp = Math.max(currentProfile.exp || 0, snap.exp || 0);
  const lv = rpgApi ? rpgApi.getLevel(exp) : (currentProfile.level || 1);
  const nextLvExp = [30, 80, 150, 250][lv - 1] || (250 + (lv - 4) * 120);
  const pct = Math.min(100, Math.round((exp / nextLvExp) * 100));
  const portraitSrc = `assets/portraits/${currentProfile.avatar || 'explorer'}.jpg`;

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
          <h3>${escapeHtml(currentProfile.display_name)}</h3>
          <span class="acct-role-chip student">學生個人端</span>
        </div>
        <p>${escapeHtml(currentProfile.department || '靜宜國際學院探索者')} · ${escapeHtml(currentProfile.email)}</p>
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
      <div class="profile-kpi"><span>雲端資料庫</span><strong>${isDemoMode ? '示範預覽模式' : 'Supabase 雲端已連線'}</strong></div>
    </div>

    <h4 class="profile-sec-title">十大主題島學習進度</h4>
    <div class="profile-stamps-grid">${stampsHtml}</div>

    <div class="profile-actions">
      <button type="button" class="tool-btn primary" id="btn-sync-now">立即同步至 Supabase 雲端</button>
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
    msg.textContent = r.mode === 'supabase'
      ? `已成功寫入 Supabase PostgreSQL 雲端資料庫（${new Date().toLocaleTimeString()}）`
      : (r.mode === 'demo' ? '目前為體驗模式；註冊正式帳號即可跨裝置雲端同步！' : `同步失敗：${r.error || '請稍後再試'}`);
  };
  bodyEl.querySelector('#btn-prof-rewards').onclick = () => {
    document.getElementById('account-modal').hidden = true;
    document.getElementById('btn-menu-rewards')?.click();
  };
  bodyEl.querySelector('#btn-logout').onclick = async () => {
    if (!isDemoMode) await supabase.auth.signOut();
    isDemoMode = false;
    currentProfile = null;
    updateTopAccountButton();
    renderAccountModal();
  };
}

async function renderTeacherPortal(bodyEl) {
  bodyEl.innerHTML = `<p style="padding:20px;text-align:center;">正在從 Supabase 雲端資料庫讀取學生探索數據…</p>`;
  let students = [];
  if (isDemoMode) {
    students = DEMO_USERS.filter(u => u.role !== 'teacher');
  } else {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .order('updated_at', { ascending: false });
    students = (!error && Array.isArray(data)) ? data : [];
  }

  const total = students.length;
  const avgExp = total ? Math.round(students.reduce((s, u) => s + (u.exp || 0), 0) / total) : 0;
  const avgIslands = total ? (students.reduce((s, u) => s + ((u.visited_islands || []).filter(i => i !== 'center').length), 0) / total).toFixed(1) : '0.0';
  const fullCleared = students.filter(u => (u.visited_islands || []).filter(i => i !== 'center').length >= 10).length;

  const islands = (contentRef?.islands || []);
  const heatRows = islands.map(isl => {
    const cnt = students.filter(u => (u.visited_islands || []).includes(isl.id)).length;
    const p = total ? Math.round((cnt / total) * 100) : 0;
    return `<div class="heat-row"><span>${escapeHtml(isl.code)} ${escapeHtml(isl.name.replace('島', ''))}</span><div class="heat-bar"><i style="width:${p}%"></i></div><em>${cnt} 人 (${p}%)</em></div>`;
  }).join('');

  const tableRows = students.map(u => {
    const vCnt = (u.visited_islands || []).filter(i => i !== 'center').length;
    const sCnt = (u.stamps || []).length;
    const aCnt = (u.found_animals || []).length;
    const dt = u.updated_at ? u.updated_at.slice(0, 10) : '-';
    return `<tr>
      <td><strong>${escapeHtml(u.display_name)}</strong><br><small>${escapeHtml(u.email)}</small></td>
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
          <h3>${escapeHtml(currentProfile.display_name)}</h3>
          <span class="acct-role-chip teacher">教師管理端</span>
        </div>
        <p>${escapeHtml(currentProfile.department || '靜宜大學國際學院')} · 資料來源：<strong>${isDemoMode ? '示範預覽數據' : 'Supabase Cloud PostgreSQL 即時連線'}</strong></p>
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
        <thead><tr><th>學生／Email</th><th>學程興趣</th><th>等級／EXP</th><th>島嶼進度</th><th>動物</th><th>更新日</th></tr></thead>
        <tbody>${tableRows || '<tr><td colspan="6">目前雲端資料庫尚無學生註冊紀錄</td></tr>'}</tbody>
      </table>
    </div>

    <div class="profile-actions">
      <button type="button" class="tool-btn primary" id="btn-export-csv">匯出 CSV 報表（Excel）</button>
      <button type="button" class="tool-btn ghost" id="btn-refresh-teacher">重新整理雲端數據</button>
      ${sheetUrl ? `<a class="tool-btn ghost" href="${sheetUrl}" target="_blank" rel="noopener noreferrer">管理漂流信試算表 ↗</a>` : ''}
      <a class="tool-btn ghost" href="assets/docs/game-guide.pdf" target="_blank" rel="noopener noreferrer">任務與參數說明 PDF</a>
      <button type="button" class="tool-btn ghost danger" id="btn-logout">登出</button>
    </div>
  `;

  bodyEl.querySelector('#btn-refresh-teacher').onclick = () => renderTeacherPortal(bodyEl);
  bodyEl.querySelector('#btn-export-csv').onclick = () => {
    const header = ['Email', '姓名', '學程興趣', '等級', 'EXP', '已探索島嶼數', '通關測驗章數', '發現動物數', '更新時間'];
    const lines = [header.join(',')];
    students.forEach(u => {
      const vCnt = (u.visited_islands || []).filter(i => i !== 'center').length;
      const row = [
        u.email, u.display_name, u.department || '', u.level || 1, u.exp || 0,
        vCnt, (u.stamps || []).length, (u.found_animals || []).length, u.updated_at || ''
      ].map(v => `"${String(v).replace(/"/g, '""')}"`);
      lines.push(row.join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `靜宜國際學院島_學生探索報表_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  bodyEl.querySelector('#btn-logout').onclick = async () => {
    if (!isDemoMode) await supabase.auth.signOut();
    isDemoMode = false;
    currentProfile = null;
    updateTopAccountButton();
    renderAccountModal();
  };
}

function renderAccountModal() {
  const bodyEl = document.getElementById('account-modal-body');
  if (!bodyEl) return;
  if (!currentProfile) {
    renderAuthForm(bodyEl);
  } else if (currentProfile.role === 'teacher') {
    renderTeacherPortal(bodyEl);
  } else {
    renderStudentPortal(bodyEl);
  }
}

export async function initAuthPortal(contentData, rpgMod) {
  contentRef = contentData;
  rpgApi = rpgMod;
  sheetUrl = (contentData?.site?.guestbook?.sheetUrl || '').trim();

  // 自動恢復既有的 Supabase 登入階段
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session && session.user) {
      isDemoMode = false;
      currentProfile = await ensureSupabaseProfile(session.user);
    }
  } catch {}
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
