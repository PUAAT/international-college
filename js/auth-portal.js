/**
 * auth-portal.js — Supabase 雲端雙端帳號、自動同步、線上公告、自訂題庫、排行榜、QR 打卡與流量分析
 * 完整涵蓋項目：#4 QR 核銷、#6 自動靜默同步、#7 教師公告、#8 自訂題庫、#9 分組排行榜、#10 個人編輯、#20 流量熱區
 */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/+esm';

const SUPABASE_URL = 'https://bssrvlqoreyjzymvryjz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_UTlk68cuT6uHS-08yf9Slg_ioAqouRO';
const PENDING_REG_KEY = 'puisle_sb_pending_reg_v1';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

let rpgApi = null;
let contentRef = null;
let sheetUrl = '';
let currentProfile = null;
let isDemoMode = false;
let authTabMode = 'login';
let teacherSubTab = 'stats'; // 'stats' | 'announce' | 'quiz' | 'qr' | 'analytics'
let syncDebounceTimer = null;

const DEMO_USERS = [
  {
    id: 'demo-s1', email: 'explorer01@example.com', display_name: '林采薇',
    role: 'student', department: '高中參訪生／BIBA 興趣', group_code: 'OPEN-DAY', avatar: 'explorer',
    exp: 85, level: 3, visited_islands: ['center', 'island-01', 'island-02', 'island-05', 'island-10'],
    stamps: ['island-01', 'island-05'], found_animals: ['cat', 'squirrel', 'penguin'],
    answered_count: 6, updated_at: new Date().toISOString()
  },
  {
    id: 'demo-s2', email: 'explorer02@example.com', display_name: '陳宇軒',
    role: 'student', department: '03 智慧媒體 (IMITA)', group_code: 'OPEN-DAY', avatar: 'creator',
    exp: 140, level: 3, visited_islands: ['center', 'island-01', 'island-03', 'island-06', 'island-08', 'island-09', 'island-10'],
    stamps: ['island-03', 'island-06', 'island-09'], found_animals: ['cat', 'butterfly', 'duck', 'whale', 'seal'],
    answered_count: 9, updated_at: new Date().toISOString()
  },
  {
    id: 'demo-t1', email: 'faculty@example.com', display_name: '國際學院指導教師',
    role: 'teacher', department: '靜宜大學國際學院', group_code: '', avatar: 'scholar',
    exp: 0, level: 1, visited_islands: ['center'], stamps: [], found_animals: [],
    answered_count: 0, updated_at: new Date().toISOString()
  }
];

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// #20 匿名流量與點擊熱區紀錄（靜默寫入 Supabase analytics_events）
export function trackAnalyticsEvent(eventType, targetId, lang = 'zh') {
  if (!eventType || !targetId) return;
  supabase.from('analytics_events').insert({
    event_type: String(eventType).slice(0, 40),
    target_id: String(targetId).slice(0, 60),
    lang: String(lang || 'zh').slice(0, 10)
  }).then(() => {}).catch(() => {});
}

// #8 取得教師於雲端建立的自訂測驗題庫
export async function fetchCustomQuizzes(islandId) {
  try {
    const { data, error } = await supabase
      .from('custom_quizzes')
      .select('id, question, options, answer, explanation')
      .eq('island_id', islandId)
      .eq('active', true);
    if (error || !Array.isArray(data)) return [];
    return data.map(row => ({
      id: 'cq-' + row.id,
      q: row.question,
      options: Array.isArray(row.options) ? row.options : [],
      answer: row.answer,
      explanation: row.explanation || ''
    }));
  } catch { return []; }
}

// #7 讀取並顯示教師端發布的頂部最新公告條
async function loadTopAnnouncementBanner() {
  try {
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false })
      .limit(1);
    if (!data || !data.length) return;
    const ann = data[0];
    if (sessionStorage.getItem('puisle_dismiss_ann_' + ann.id)) return;
    let bar = document.getElementById('live-announcement-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'live-announcement-bar';
      bar.className = 'live-announcement-bar';
      document.body.appendChild(bar);
    }
    const linkHtml = ann.link_url
      ? `<a href="${escapeHtml(ann.link_url)}" target="_blank" rel="noopener noreferrer">查看詳情 ↗</a>`
      : '';
    bar.innerHTML = `
      <span class="ann-pill">公告</span>
      <span class="ann-text"><strong>${escapeHtml(ann.title)}</strong> ${escapeHtml(ann.body || '')} ${linkHtml}</span>
      <button type="button" class="ann-close" aria-label="關閉公告">×</button>
    `;
    bar.querySelector('.ann-close').onclick = () => {
      sessionStorage.setItem('puisle_dismiss_ann_' + ann.id, '1');
      bar.remove();
    };
  } catch {}
}

// #4 處理網址 QR Code 現場打卡參數 (?checkin=PUIC-01)
async function handleQrCheckinParam() {
  const params = new URLSearchParams(window.location.search);
  const code = (params.get('checkin') || '').trim().toUpperCase();
  if (!code) return;
  const stationMap = {
    'PUIC-IC': 'center', 'PUIC-01': 'island-01', 'PUIC-02': 'island-02',
    'PUIC-03': 'island-03', 'PUIC-04': 'island-04', 'PUIC-05': 'island-05',
    'PUIC-06': 'island-06', 'PUIC-07': 'island-07', 'PUIC-08': 'island-08',
    'PUIC-09': 'island-09', 'PUIC-10': 'island-10'
  };
  const islandId = stationMap[code];
  if (islandId && rpgApi) rpgApi.markVisited(islandId);

  if (currentProfile && !isDemoMode) {
    await supabase.from('qr_checkins').upsert(
      { user_id: currentProfile.id, station_code: code },
      { onConflict: 'user_id,station_code' }
    );
  }
  if (window.history && window.history.replaceState) {
    params.delete('checkin');
    const nextUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
    window.history.replaceState({}, '', nextUrl);
  }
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
    try { const raw = localStorage.getItem(PENDING_REG_KEY); if (raw) pending = JSON.parse(raw); } catch {}
  }

  const snap = getLiveProgressSnapshot();
  const insertRow = {
    id: authUser.id,
    email: authUser.email || '',
    display_name: (pending?.displayName || (authUser.email || '方濟旅人').split('@')[0]).slice(0, 24),
    role: 'student',
    department: pending?.department || '靜宜國際學院探索者',
    group_code: (pending?.groupCode || '').trim().toUpperCase().slice(0, 20),
    avatar: pending?.role === 'teacher' ? 'scholar' : 'explorer',
    ...snap,
    updated_at: new Date().toISOString()
  };

  await supabase.from('profiles').insert(insertRow);
  if (pending?.role === 'teacher' && pending?.inviteCode) {
    await supabase.rpc('verify_teacher_code', { invite_code: pending.inviteCode });
  }
  try { localStorage.removeItem(PENDING_REG_KEY); } catch {}

  const { data: fresh } = await supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
  return fresh || insertRow;
}

// #6 自動靜默雲端同步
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

  const { error } = await supabase.from('profiles').update(merged).eq('id', currentProfile.id);
  if (error) return { ok: false, error: error.message };
  return { ok: true, mode: 'supabase' };
}

function scheduleAutoSync() {
  if (!currentProfile || isDemoMode) return;
  if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
  syncDebounceTimer = setTimeout(() => { syncCurrentUserProgress(); }, 1200);
}

// #9 公開分組排行榜 Modal
export async function openLeaderboardModal(defaultGroup = '') {
  const modal = document.getElementById('admissions-modal');
  const titleEl = document.getElementById('adm-modal-title');
  const bodyEl = document.getElementById('adm-modal-body');
  if (!modal || !bodyEl) return;
  if (titleEl) titleEl.textContent = '全院探索排行榜';

  async function renderBoard(groupFilter) {
    bodyEl.innerHTML = `<p style="text-align:center;padding:18px;">正在載入排行榜…</p>`;
    const { data, error } = await supabase.rpc('get_leaderboard', { p_group_code: groupFilter || '' });
    const rows = (!error && Array.isArray(data) && data.length)
      ? data
      : DEMO_USERS.filter(u => u.role === 'student').map(u => ({
          display_name: u.display_name, department: u.department, group_code: u.group_code,
          avatar: u.avatar, level: u.level, exp: u.exp,
          island_count: u.visited_islands.length, animal_count: u.found_animals.length
        }));

    bodyEl.innerHTML = `
      <div class="lb-filter-row">
        <input id="lb-group-input" type="text" value="${escapeHtml(groupFilter)}" placeholder="輸入班級或參訪團代碼篩選，留空看全院">
        <button type="button" class="tool-btn primary" id="btn-lb-filter">篩選</button>
      </div>
      <div class="teacher-table-wrap" style="max-height:54vh;">
        <table class="teacher-table">
          <thead><tr><th>名次</th><th>探索者</th><th>學程／分組</th><th>等級</th><th>EXP</th><th>探索島／動物</th></tr></thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr>
                <td><strong>#${i + 1}</strong></td>
                <td>${escapeHtml(r.display_name)}</td>
                <td>${escapeHtml(r.department || '-')}${r.group_code ? ` <span class="acct-role-chip">${escapeHtml(r.group_code)}</span>` : ''}</td>
                <td>Lv.${r.level || 1}</td>
                <td><strong>${r.exp || 0}</strong></td>
                <td>${r.island_count || 0} 島 · ${r.animal_count || 0} 動物</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    bodyEl.querySelector('#btn-lb-filter').onclick = () => {
      renderBoard(bodyEl.querySelector('#lb-group-input').value.trim());
    };
  }
  renderBoard(defaultGroup || currentProfile?.group_code || '');
  modal.hidden = false;
}

function renderAuthForm(bodyEl) {
  bodyEl.innerHTML = `
    <div class="auth-tabs">
      <button type="button" class="hub-tab-btn ${authTabMode === 'login' ? 'active' : ''}" data-auth-tab="login">帳號登入</button>
      <button type="button" class="hub-tab-btn ${authTabMode === 'register' ? 'active' : ''}" data-auth-tab="register">建立雲端帳號</button>
    </div>
    <form id="auth-form" class="auth-form">
      <div class="auth-field">
        <label for="auth-email">電子郵件</label>
        <input id="auth-email" type="email" required placeholder="例如 name@example.com">
      </div>
      <div class="auth-field">
        <label for="auth-password">密碼</label>
        <input id="auth-password" type="password" required minlength="6" placeholder="至少 6 碼">
      </div>
      ${authTabMode === 'register' ? `
        <div class="auth-row-2">
          <div class="auth-field">
            <label for="auth-name">顯示名稱</label>
            <input id="auth-name" type="text" required maxlength="20" placeholder="例如 王小明／林老師">
          </div>
          <div class="auth-field">
            <label for="auth-group">班級／參訪代碼</label>
            <input id="auth-group" type="text" maxlength="16" placeholder="選填，例如 OPEN-DAY">
          </div>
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
      <button type="submit" class="tool-btn primary full-width">${authTabMode === 'login' ? '登入雲端個人頁面' : '註冊雲端帳號'}</button>
    </form>
    <div class="auth-demo-bar">
      <span>免註冊預覽：</span>
      <button type="button" class="tool-btn ghost" id="btn-demo-student">一鍵體驗學生端</button>
      <button type="button" class="tool-btn ghost" id="btn-demo-teacher">一鍵體驗教師端</button>
      <button type="button" class="tool-btn ghost" id="btn-open-lb-auth">查看排行榜</button>
    </div>
    <p class="source-footnote">由 Supabase 雲端資料庫提供帳號驗證與跨裝置進度同步。</p>
  `;

  bodyEl.querySelectorAll('[data-auth-tab]').forEach(btn => {
    btn.onclick = () => { authTabMode = btn.getAttribute('data-auth-tab'); renderAccountModal(); };
  });
  const roleSel = bodyEl.querySelector('#auth-role');
  const codeWrap = bodyEl.querySelector('#teacher-code-wrap');
  if (roleSel && codeWrap) roleSel.onchange = () => { codeWrap.hidden = roleSel.value !== 'teacher'; };

  bodyEl.querySelector('#btn-demo-student').onclick = () => {
    isDemoMode = true; currentProfile = { ...DEMO_USERS[0] }; updateTopAccountButton(); renderAccountModal();
  };
  bodyEl.querySelector('#btn-demo-teacher').onclick = () => {
    isDemoMode = true; currentProfile = { ...DEMO_USERS[2] }; updateTopAccountButton(); renderAccountModal();
  };
  bodyEl.querySelector('#btn-open-lb-auth').onclick = () => {
    document.getElementById('account-modal').hidden = true;
    openLeaderboardModal('');
  };

  const form = bodyEl.querySelector('#auth-form');
  const msgEl = bodyEl.querySelector('#auth-msg');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const email = bodyEl.querySelector('#auth-email').value.trim().toLowerCase();
    const password = bodyEl.querySelector('#auth-password').value;
    msgEl.textContent = '連線驗證中…';

    if (authTabMode === 'register') {
      const displayName = bodyEl.querySelector('#auth-name').value.trim();
      const role = bodyEl.querySelector('#auth-role').value;
      const department = bodyEl.querySelector('#auth-dept').value;
      const groupCode = (bodyEl.querySelector('#auth-group')?.value || '').trim().toUpperCase();
      const inviteCode = (bodyEl.querySelector('#auth-invite')?.value || '').trim();
      const meta = { displayName, role, department, groupCode, inviteCode };
      try { localStorage.setItem(PENDING_REG_KEY, JSON.stringify(meta)); } catch {}

      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: 'https://puaat.github.io/international-college/' }
      });
      if (error) { msgEl.textContent = `註冊失敗：${error.message}`; return; }
      if (data.session && data.user) {
        isDemoMode = false;
        currentProfile = await ensureSupabaseProfile(data.user, meta);
        updateTopAccountButton();
        renderAccountModal();
      } else {
        msgEl.textContent = `已寄出驗證信至 ${email}，請點擊信中連結啟用後即可登入！`;
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) { msgEl.textContent = '登入失敗：帳號或密碼錯誤。'; return; }
      isDemoMode = false;
      currentProfile = await ensureSupabaseProfile(data.user);
      updateTopAccountButton();
      renderAccountModal();
    }
  };
}

// #10 學生端個人頁面（含即時頭像、暱稱、分組代碼編輯與 3D 角色切換）
function renderStudentPortal(bodyEl) {
  const snap = getLiveProgressSnapshot();
  const mergedVisited = Array.from(new Set([...(currentProfile.visited_islands || []), ...(snap.visited_islands || [])]));
  const mergedStamps = Array.from(new Set([...(currentProfile.stamps || []), ...(snap.stamps || [])]));
  const mergedAnimals = Array.from(new Set([...(currentProfile.found_animals || []), ...(snap.found_animals || [])]));
  const exp = Math.max(currentProfile.exp || 0, snap.exp || 0);
  const lv = rpgApi ? rpgApi.getLevel(exp) : (currentProfile.level || 1);
  const nextLvExp = [30, 80, 150, 250][lv - 1] || (250 + (lv - 4) * 120);
  const pct = Math.min(100, Math.round((exp / nextLvExp) * 100));
  const curAvatar = currentProfile.avatar || 'explorer';

  const islands = (contentRef?.islands || []);
  const stampsHtml = islands.map(isl => {
    const done = mergedStamps.includes(isl.id);
    const vis = mergedVisited.includes(isl.id);
    return `<div class="profile-stamp-item ${done ? 'done' : (vis ? 'vis' : '')}"><strong>${escapeHtml(isl.code)}</strong><span>${escapeHtml(isl.name.replace('島', ''))}</span><em>${done ? '測驗通關' : (vis ? '已登島' : '未探索')}</em></div>`;
  }).join('');

  bodyEl.innerHTML = `
    <div class="profile-hero student">
      <img class="profile-avatar" src="assets/portraits/${curAvatar}.jpg" alt="頭像">
      <div class="profile-hero-meta">
        <div class="profile-name-row">
          <h3>${escapeHtml(currentProfile.display_name)}</h3>
          <span class="acct-role-chip student">學生個人端</span>
          ${currentProfile.group_code ? `<span class="acct-role-chip">${escapeHtml(currentProfile.group_code)}</span>` : ''}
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
      <div class="profile-kpi"><span>極地動物</span><strong>${mergedAnimals.length} / 9</strong></div>
      <div class="profile-kpi"><span>同步狀態</span><strong>${isDemoMode ? '體驗預覽' : '雲端自動同步'}</strong></div>
    </div>

    <details class="profile-edit-box">
      <summary>編輯個人頭像、暱稱與班級代碼</summary>
      <div class="auth-row-2" style="margin-top:10px;">
        <div class="auth-field"><label>顯示名稱</label><input id="ed-name" type="text" maxlength="20" value="${escapeHtml(currentProfile.display_name)}"></div>
        <div class="auth-field"><label>班級／參訪代碼</label><input id="ed-group" type="text" maxlength="16" value="${escapeHtml(currentProfile.group_code || '')}" placeholder="例如 OPEN-DAY"></div>
      </div>
      <div class="auth-row-2" style="margin-top:8px;">
        <div class="auth-field">
          <label>3D 角色造型</label>
          <select id="ed-avatar">
            <option value="explorer" ${curAvatar === 'explorer' ? 'selected' : ''}>探險家</option>
            <option value="scholar" ${curAvatar === 'scholar' ? 'selected' : ''}>學者</option>
            <option value="creator" ${curAvatar === 'creator' ? 'selected' : ''}>創作者</option>
          </select>
        </div>
        <div class="auth-field"><label>興趣學程</label><input id="ed-dept" type="text" maxlength="36" value="${escapeHtml(currentProfile.department || '')}"></div>
      </div>
      <button type="button" class="tool-btn primary" id="btn-save-profile" style="margin-top:10px;">儲存並套用 3D 造型</button>
    </details>

    <h4 class="profile-sec-title">十大主題島學習進度</h4>
    <div class="profile-stamps-grid">${stampsHtml}</div>

    <div class="profile-actions">
      <button type="button" class="tool-btn primary" id="btn-sync-now">立即同步雲端</button>
      <button type="button" class="tool-btn ghost" id="btn-prof-lb">查看排行榜</button>
      <button type="button" class="tool-btn ghost" id="btn-prof-rewards">集章獎勵室</button>
      <a class="tool-btn ghost" href="assets/docs/user-manual.pdf" target="_blank" rel="noopener noreferrer">完整使用說明書 PDF</a>
      <a class="tool-btn ghost" href="assets/docs/game-guide.pdf" target="_blank" rel="noopener noreferrer">參數架構 PDF</a>
      <button type="button" class="tool-btn ghost danger" id="btn-logout">登出</button>
    </div>
    <p class="auth-msg" id="sync-status-msg" role="status"></p>
  `;

  bodyEl.querySelector('#btn-save-profile').onclick = async () => {
    const display_name = bodyEl.querySelector('#ed-name').value.trim() || currentProfile.display_name;
    const group_code = bodyEl.querySelector('#ed-group').value.trim().toUpperCase();
    const avatar = bodyEl.querySelector('#ed-avatar').value;
    const department = bodyEl.querySelector('#ed-dept').value.trim();
    currentProfile = { ...currentProfile, display_name, group_code, avatar, department };
    if (rpgApi && typeof rpgApi.setAdventurerAppearance === 'function') {
      rpgApi.setAdventurerAppearance(display_name, avatar);
    }
    if (!isDemoMode) {
      await supabase.from('profiles').update({ display_name, group_code, avatar, department, updated_at: new Date().toISOString() }).eq('id', currentProfile.id);
    }
    updateTopAccountButton();
    renderStudentPortal(bodyEl);
  };

  bodyEl.querySelector('#btn-sync-now').onclick = async () => {
    const msg = bodyEl.querySelector('#sync-status-msg');
    const r = await syncCurrentUserProgress();
    msg.textContent = r.mode === 'supabase' ? `已完成雲端同步（${new Date().toLocaleTimeString()}）` : '體驗模式不寫入雲端，登入正式帳號即可跨裝置同步。';
  };
  bodyEl.querySelector('#btn-prof-lb').onclick = () => {
    document.getElementById('account-modal').hidden = true;
    openLeaderboardModal(currentProfile.group_code || '');
  };
  bodyEl.querySelector('#btn-prof-rewards').onclick = () => {
    document.getElementById('account-modal').hidden = true;
    document.getElementById('btn-menu-rewards')?.click();
  };
  bodyEl.querySelector('#btn-logout').onclick = async () => {
    if (!isDemoMode) await supabase.auth.signOut();
    isDemoMode = false; currentProfile = null; updateTopAccountButton(); renderAccountModal();
  };
}

// 教師端管理儀表板（5 大頁籤：學生數據 / 發布公告 / 自訂題庫 / QR 現場核銷 / 流量熱區分析）
async function renderTeacherPortal(bodyEl) {
  bodyEl.innerHTML = `<p style="padding:20px;text-align:center;">正在讀取雲端管理數據…</p>`;

  const students = isDemoMode
    ? DEMO_USERS.filter(u => u.role !== 'teacher')
    : ((await supabase.from('profiles').select('*').eq('role', 'student').order('updated_at', { ascending: false })).data || []);

  const tabsHtml = `
    <div class="profile-hero teacher">
      <img class="profile-avatar" src="assets/portraits/scholar.jpg" alt="教師頭像">
      <div class="profile-hero-meta">
        <div class="profile-name-row">
          <h3>${escapeHtml(currentProfile.display_name)}</h3>
          <span class="acct-role-chip teacher">教師管理端</span>
        </div>
        <p>${escapeHtml(currentProfile.department || '靜宜大學國際學院')} · ${isDemoMode ? '示範預覽' : 'Supabase 雲端即時連線'}</p>
      </div>
      <button type="button" class="tool-btn ghost danger" id="btn-logout">登出</button>
    </div>
    <div class="hub-tabs">
      <button type="button" class="hub-tab-btn ${teacherSubTab === 'stats' ? 'active' : ''}" data-ttab="stats">學生數據</button>
      <button type="button" class="hub-tab-btn ${teacherSubTab === 'announce' ? 'active' : ''}" data-ttab="announce">線上公告</button>
      <button type="button" class="hub-tab-btn ${teacherSubTab === 'quiz' ? 'active' : ''}" data-ttab="quiz">自訂題庫</button>
      <button type="button" class="hub-tab-btn ${teacherSubTab === 'qr' ? 'active' : ''}" data-ttab="qr">現場 QR 核銷</button>
      <button type="button" class="hub-tab-btn ${teacherSubTab === 'analytics' ? 'active' : ''}" data-ttab="analytics">招生熱區分析</button>
    </div>
    <div id="teacher-sub-content"></div>
  `;
  bodyEl.innerHTML = tabsHtml;

  bodyEl.querySelector('#btn-logout').onclick = async () => {
    if (!isDemoMode) await supabase.auth.signOut();
    isDemoMode = false; currentProfile = null; updateTopAccountButton(); renderAccountModal();
  };
  bodyEl.querySelectorAll('[data-ttab]').forEach(b => {
    b.onclick = () => { teacherSubTab = b.getAttribute('data-ttab'); renderTeacherPortal(bodyEl); };
  });

  const sub = bodyEl.querySelector('#teacher-sub-content');

  if (teacherSubTab === 'stats') {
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
    sub.innerHTML = `
      <div class="profile-kpi-grid">
        <div class="profile-kpi"><span>註冊學生數</span><strong>${total} 人</strong></div>
        <div class="profile-kpi"><span>平均探索島</span><strong>${avgIslands} / 10</strong></div>
        <div class="profile-kpi"><span>平均經驗值</span><strong>${avgExp} EXP</strong></div>
        <div class="profile-kpi"><span>全島通關</span><strong>${fullCleared} 人</strong></div>
      </div>
      <div class="teacher-heat-list">${heatRows}</div>
      <div class="teacher-table-wrap">
        <table class="teacher-table">
          <thead><tr><th>學生／Email</th><th>分組／學程</th><th>等級／EXP</th><th>島嶼進度</th><th>動物</th></tr></thead>
          <tbody>${students.map(u => `<tr><td><strong>${escapeHtml(u.display_name)}</strong><br><small>${escapeHtml(u.email)}</small></td><td>${escapeHtml(u.group_code || '')} ${escapeHtml(u.department || '-')}</td><td>Lv.${u.level || 1} (${u.exp || 0})</td><td>${(u.visited_islands || []).filter(i => i !== 'center').length}/10 島 · ${(u.stamps || []).length} 章</td><td>${(u.found_animals || []).length}/9</td></tr>`).join('') || '<tr><td colspan="5">尚無學生紀錄</td></tr>'}</tbody>
        </table>
      </div>
      <div class="profile-actions">
        <button type="button" class="tool-btn primary" id="btn-export-csv">匯出 CSV 報表</button>
        ${sheetUrl ? `<a class="tool-btn ghost" href="${sheetUrl}" target="_blank" rel="noopener noreferrer">管理漂流信試算表 ↗</a>` : ''}
        <a class="tool-btn ghost" href="assets/docs/user-manual.pdf" target="_blank" rel="noopener noreferrer">完整使用說明書 PDF</a>
      <a class="tool-btn ghost" href="assets/docs/game-guide.pdf" target="_blank" rel="noopener noreferrer">參數架構 PDF</a>
      </div>
    `;
    sub.querySelector('#btn-export-csv').onclick = () => {
      const lines = ['Email,姓名,分組代碼,學程興趣,等級,EXP,已探索島數,通關章數,動物數'];
      students.forEach(u => lines.push([u.email, u.display_name, u.group_code || '', u.department || '', u.level || 1, u.exp || 0, (u.visited_islands || []).filter(i => i !== 'center').length, (u.stamps || []).length, (u.found_animals || []).length].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' }));
      a.download = `靜宜國際學院島_學生報表_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    };
  } else if (teacherSubTab === 'announce') {
    const anns = isDemoMode ? [] : ((await supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(10)).data || []);
    sub.innerHTML = `
      <form id="ann-form" class="auth-form">
        <div class="auth-field"><label>公告標題</label><input id="ann-title" required placeholder="例如 2026 國際學院 Open Day 開放報名！"></div>
        <div class="auth-row-2">
          <div class="auth-field"><label>簡短說明</label><input id="ann-body" placeholder="活動時間、地點或重點"></div>
          <div class="auth-field"><label>相關連結</label><input id="ann-link" type="url" placeholder="https://b011.pu.edu.tw/"></div>
        </div>
        <button type="submit" class="tool-btn primary">立即發布全站頂部公告</button>
        <p class="auth-msg" id="ann-msg"></p>
      </form>
      <div class="teacher-table-wrap" style="margin-top:10px;">
        <table class="teacher-table">
          <thead><tr><th>公告標題</th><th>狀態</th><th>操作</th></tr></thead>
          <tbody>${anns.map(a => `<tr><td><strong>${escapeHtml(a.title)}</strong><br><small>${escapeHtml(a.body)}</small></td><td>${a.active ? '顯示中' : '已下架'}</td><td><button type="button" class="tool-btn ghost" data-del-ann="${a.id}">下架</button></td></tr>`).join('') || '<tr><td colspan="3">目前尚無雲端公告</td></tr>'}</tbody>
        </table>
      </div>
    `;
    sub.querySelector('#ann-form').onsubmit = async (e) => {
      e.preventDefault();
      if (isDemoMode) { sub.querySelector('#ann-msg').textContent = '請登入正式教師帳號以寫入雲端公告。'; return; }
      await supabase.from('announcements').insert({
        title: sub.querySelector('#ann-title').value.trim(),
        body: sub.querySelector('#ann-body').value.trim(),
        link_url: sub.querySelector('#ann-link').value.trim(),
        created_by: currentProfile.id
      });
      loadTopAnnouncementBanner();
      renderTeacherPortal(bodyEl);
    };
    sub.querySelectorAll('[data-del-ann]').forEach(btn => {
      btn.onclick = async () => {
        await supabase.from('announcements').update({ active: false }).eq('id', btn.getAttribute('data-del-ann'));
        renderTeacherPortal(bodyEl);
      };
    });
  } else if (teacherSubTab === 'quiz') {
    const cqs = isDemoMode ? [] : ((await supabase.from('custom_quizzes').select('*').eq('active', true).order('created_at', { ascending: false }).limit(15)).data || []);
    sub.innerHTML = `
      <form id="cq-form" class="auth-form">
        <div class="auth-row-2">
          <div class="auth-field"><label>指定島嶼</label>
            <select id="cq-island">${(contentRef?.islands || []).map(i => `<option value="${i.id}">${escapeHtml(i.code)} ${escapeHtml(i.name)}</option>`).join('')}</select>
          </div>
          <div class="auth-field"><label>題目內容</label><input id="cq-q" required placeholder="輸入測驗問題"></div>
        </div>
        <div class="auth-row-2">
          <div class="auth-field"><label>正確選項 A</label><input id="cq-a" required placeholder="正確答案文字"></div>
          <div class="auth-field"><label>干擾選項 B</label><input id="cq-b" required placeholder="錯誤選項 1"></div>
        </div>
        <div class="auth-row-2">
          <div class="auth-field"><label>干擾選項 C</label><input id="cq-c" required placeholder="錯誤選項 2"></div>
          <div class="auth-field"><label>詳解說明</label><input id="cq-exp" placeholder="答題後顯示的解析"></div>
        </div>
        <button type="submit" class="tool-btn primary">新增至該島即時題庫</button>
        <p class="auth-msg" id="cq-msg"></p>
      </form>
      <div class="teacher-table-wrap" style="margin-top:10px;">
        <table class="teacher-table">
          <thead><tr><th>島嶼</th><th>自訂題目</th><th>操作</th></tr></thead>
          <tbody>${cqs.map(q => `<tr><td>${escapeHtml(q.island_id)}</td><td>${escapeHtml(q.question)}</td><td><button type="button" class="tool-btn ghost" data-del-cq="${q.id}">刪除</button></td></tr>`).join('') || '<tr><td colspan="3">尚無自訂題目</td></tr>'}</tbody>
        </table>
      </div>
    `;
    sub.querySelector('#cq-form').onsubmit = async (e) => {
      e.preventDefault();
      if (isDemoMode) { sub.querySelector('#cq-msg').textContent = '請登入正式教師帳號以新增題庫。'; return; }
      await supabase.from('custom_quizzes').insert({
        island_id: sub.querySelector('#cq-island').value,
        question: sub.querySelector('#cq-q').value.trim(),
        options: [
          { id: 'a', text: sub.querySelector('#cq-a').value.trim() },
          { id: 'b', text: sub.querySelector('#cq-b').value.trim() },
          { id: 'c', text: sub.querySelector('#cq-c').value.trim() }
        ],
        answer: 'a',
        explanation: sub.querySelector('#cq-exp').value.trim(),
        created_by: currentProfile.id
      });
      renderTeacherPortal(bodyEl);
    };
    sub.querySelectorAll('[data-del-cq]').forEach(btn => {
      btn.onclick = async () => {
        await supabase.from('custom_quizzes').update({ active: false }).eq('id', btn.getAttribute('data-del-cq'));
        renderTeacherPortal(bodyEl);
      };
    });
  } else if (teacherSubTab === 'qr') {
    const checkins = isDemoMode ? [] : ((await supabase.from('qr_checkins').select('id, station_code, redeemed, checked_in_at, user_id').order('checked_in_at', { ascending: false }).limit(30)).data || []);
    const baseQr = 'https://puaat.github.io/international-college/?checkin=';
    sub.innerHTML = `
      <p class="modal-desc">將下列專屬網址製成實體 QR Code 張貼於方濟樓各攤位，訪客掃碼即自動登島蓋章並紀錄於此處供系辦核銷發獎：</p>
      <div class="qr-links-box">
        <code>${baseQr}PUIC-IC</code> · <code>${baseQr}PUIC-01</code> ~ <code>PUIC-10</code>
      </div>
      <div class="teacher-table-wrap" style="margin-top:10px;">
        <table class="teacher-table">
          <thead><tr><th>打卡站點</th><th>打卡時間</th><th>發獎狀態</th><th>操作</th></tr></thead>
          <tbody>${checkins.map(c => `<tr><td><strong>${escapeHtml(c.station_code)}</strong></td><td>${(c.checked_in_at || '').slice(0, 16).replace('T', ' ')}</td><td>${c.redeemed ? '已發獎' : '未核銷'}</td><td><button type="button" class="tool-btn ghost" data-redeem="${c.id}" data-val="${!c.redeemed}">${c.redeemed ? '取消核銷' : '標記已發獎'}</button></td></tr>`).join('') || '<tr><td colspan="4">尚無現場掃碼打卡紀錄</td></tr>'}</tbody>
        </table>
      </div>
    `;
    sub.querySelectorAll('[data-redeem]').forEach(btn => {
      btn.onclick = async () => {
        await supabase.from('qr_checkins').update({ redeemed: btn.getAttribute('data-val') === 'true' }).eq('id', btn.getAttribute('data-redeem'));
        renderTeacherPortal(bodyEl);
      };
    });
  } else if (teacherSubTab === 'analytics') {
    const evs = isDemoMode ? [] : ((await supabase.from('analytics_events').select('event_type, target_id, lang').order('created_at', { ascending: false }).limit(500)).data || []);
    const islandCounts = {};
    const langCounts = {};
    evs.forEach(ev => {
      if (ev.event_type === 'island_open') islandCounts[ev.target_id] = (islandCounts[ev.target_id] || 0) + 1;
      langCounts[ev.lang || 'zh'] = (langCounts[ev.lang || 'zh'] || 0) + 1;
    });
    const maxC = Math.max(1, ...Object.values(islandCounts));
    const bars = Object.entries(islandCounts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `
      <div class="heat-row"><span>${escapeHtml(k)}</span><div class="heat-bar"><i style="width:${Math.round((v / maxC) * 100)}%"></i></div><em>${v} 次</em></div>
    `).join('');
    const langChips = Object.entries(langCounts).map(([l, c]) => `<span class="acct-role-chip">${l.toUpperCase()}: ${c}</span>`).join(' ');
    sub.innerHTML = `
      <h4 class="profile-sec-title">近期島嶼點擊熱區（共 ${evs.length} 筆匿名事件）</h4>
      <div class="teacher-heat-list">${bars || '<p>尚無匿名點擊紀錄，訪客瀏覽島嶼後將自動累積。</p>'}</div>
      <h4 class="profile-sec-title">訪客語系分佈</h4>
      <div class="profile-actions">${langChips || '<span>尚無紀錄</span>'}</div>
    `;
  }
}

function renderAccountModal() {
  const bodyEl = document.getElementById('account-modal-body');
  if (!bodyEl) return;
  if (!currentProfile) renderAuthForm(bodyEl);
  else if (currentProfile.role === 'teacher') renderTeacherPortal(bodyEl);
  else renderStudentPortal(bodyEl);
}

export async function initAuthPortal(contentData, rpgMod) {
  contentRef = contentData;
  rpgApi = rpgMod;
  sheetUrl = (contentData?.site?.guestbook?.sheetUrl || '').trim();

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session && session.user) {
      isDemoMode = false;
      currentProfile = await ensureSupabaseProfile(session.user);
    }
  } catch {}
  updateTopAccountButton();
  loadTopAnnouncementBanner();
  handleQrCheckinParam();

  // #6 監聽探索進度變動，自動靜默同步至 Supabase
  window.addEventListener('rpg-progress-changed', scheduleAutoSync);

  const modal = document.getElementById('account-modal');
  const openBtn = document.getElementById('btn-open-account');
  const closeBtn = document.getElementById('btn-close-account');
  if (!modal) return;

  if (openBtn) openBtn.onclick = () => { renderAccountModal(); modal.hidden = false; };
  if (closeBtn) closeBtn.onclick = () => { modal.hidden = true; };
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
}
