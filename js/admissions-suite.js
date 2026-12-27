/**
 * admissions-suite.js — 招生與高中參訪四大互動模組
 * #1 高中生 1 分鐘適性選系測驗
 * #2 一鍵學程橫向比較表（BIBA / GFLEP / IMITA / GMBA / GMET）
 * #3 校園實景照片牆輪播與放大檢視
 * #5 411 海外姊妹校與雙聯互動世界地圖
 */

// #1 適性選系測驗題庫（4 題情境，計算 BIBA / GFLEP / IMITA 適配分數）
const MAJOR_QUIZ_QS = [
  {
    q: '1. 週末社團或專題分組時，你最享受扮演哪一種角色？',
    opts: [
      { label: '規劃專案時程、談贊助合作與市場行銷策略', scores: { 'island-01': 3, 'island-03': 1 } },
      { label: '設計互動教材、帶領跨文化分享或教導學弟妹', scores: { 'island-02': 3, 'island-01': 1 } },
      { label: '拍片剪輯、設計視覺簡報、玩 AI 與數據圖表', scores: { 'island-03': 3, 'island-02': 1 } }
    ]
  },
  {
    q: '2. 談到大學期間的「海外移動與國際交流」，你最期待的是？',
    opts: [
      { label: '大三出國交換一年，或攻讀美／德／英 2+2 雙聯商管學位', scores: { 'island-01': 3 } },
      { label: '走進海外中小學或雙語教室，體驗跨國語言教育與數位學習', scores: { 'island-02': 3 } },
      { label: '與外籍生組隊拍跨國影音作品、赴媒體或科技企業實習', scores: { 'island-03': 3 } }
    ]
  },
  {
    q: '3. 哪一類課程名稱最讓你眼睛一亮？',
    opts: [
      { label: '國際貿易行銷、永續管理、數位商務與品牌策略', scores: { 'island-01': 3 } },
      { label: 'AR 眼鏡雙語教學、AI 輔助語言學習、VR 數位教材設計', scores: { 'island-02': 3, 'island-03': 1 } },
      { label: '新媒體敘事創作、人工智慧與大數據分析、資訊視覺化與物聯網', scores: { 'island-03': 3 } }
    ]
  },
  {
    q: '4. 想像畢業後的第一份理想工作，哪個畫面最像你？',
    opts: [
      { label: '跨國企業品牌經理、外商業務開發或國際貿易專案主管', scores: { 'island-01': 3 } },
      { label: '雙語教育設計師、EdTech 數位學習顧問或國際教育推廣者', scores: { 'island-02': 3 } },
      { label: '數位媒體製作人、AI 內容策略師、資料視覺化與社群營運專家', scores: { 'island-03': 3 } }
    ]
  }
];

const MAJOR_RESULTS = {
  'island-01': {
    code: 'BIBA',
    name: '01 寰宇管理學士學位學程',
    tagline: '全英語商管小班 × 畢業前海外研修一學年 × 美德英雙聯學位',
    reason: '你擅長策略思考、跨國溝通與商務規劃，BIBA 的六大跨領域管理模組與海外雙聯網絡能讓你直接接軌國際職場。'
  },
  'island-02': {
    code: 'GFLEP',
    name: '02 寰宇外語教育學士學位學程',
    tagline: '雙語教學 × AI 與 VR/AR 數位教育科技（116 更名教育科技與語言應用）',
    reason: '你熱愛語言溝通、知識傳遞與創新教學，GFLEP 結合雙語實務與教育科技，更可銜接本院 GMET 碩士一貫深造。'
  },
  'island-03': {
    code: 'IMITA',
    name: '03 智慧媒體與創新科技應用學士學位學程',
    tagline: '中部唯一全英語媒體科技學程 × 影音敘事 × AI 大數據與物聯網',
    reason: '你對數位創作、影像敘事與前沿科技充滿熱情，IMITA 與外籍生共學的小班製作模式能累積亮眼的跨國作品集。'
  }
};

// #3 校園實景照片資料（精選靜宜校園與各主題對應實景）
export const CAMPUS_GALLERY = [
  {
    islands: ['center', 'island-01', 'island-04', 'island-10'],
    src: 'og-cover.jpg',
    title: '靜宜大學校園空拍與主顧聖母堂',
    caption: '綠意盎然的臺中沙鹿校園，方濟樓即位於校園核心教學區。'
  },
  {
    islands: ['island-01', 'island-04', 'center'],
    src: 'https://ibap.pu.edu.tw/var/file/95/1095/img/477857232.jpg',
    title: '寰宇管理學程 BIBA 專題與國際共學',
    caption: '方濟樓 108 室全英語小班商管課程，與各國同學並肩完成專題簡報。'
  },
  {
    islands: ['island-02', 'island-05', 'island-09'],
    src: 'https://i.ytimg.com/vi/v2OMeiQ2dEk/hqdefault.jpg',
    title: '數位教育 VR 專題成果展實景',
    caption: '學生於智慧教室親手設計並展示 VR 沉浸式教學專案。'
  },
  {
    islands: ['island-02', 'island-09'],
    src: 'https://i.ytimg.com/vi/vEXd9Ka2Gmw/hqdefault.jpg',
    title: 'AR 眼鏡應用於雙語教育實作',
    caption: '結合 SDGs 優質教育目標，體驗 AR 智慧眼鏡融入雙語課堂。'
  },
  {
    islands: ['island-03'],
    src: 'https://i.ytimg.com/vi/UXi04ES_IR0/hqdefault.jpg',
    title: 'ColleGo! OPEN DAY 學程實景開箱',
    caption: '由師生親自帶看國際學院教室空間、課程特色與學習成果。'
  },
  {
    islands: ['island-06', 'island-07', 'island-08'],
    src: 'https://i.ytimg.com/vi/u4YQCgcPGYI/hqdefault.jpg',
    title: '外語教學中心自學平台與英語角',
    caption: '每週 7 位中外師輪值陪伴練習英文口說，銜接 411 遊留學。'
  }
];

// #5 411 海外姊妹校與雙聯合作據點（SVG 世界地圖座標 0..800 × 0..400）
const WORLD_PARTNERS = [
  { id: 'tw', x: 642, y: 215, country: '臺灣・靜宜大學（起點）', program: '411 遊留學中心 × 國際學院方濟樓', detail: '所有學程海外交換、雙聯學位與海外見習的起航基地，連結全球 ISEP 逾 300 所大學。', color: '#c45b2c' },
  { id: 'us', x: 175, y: 155, country: '美國（多所姊妹校與 ISEP）', program: 'BIBA 2+2 / 3+1 雙聯 & ISEP 交換', detail: '可申請美國姊妹校雙聯學士學位或 ISEP 學期交換，繳交靜宜母校相關費用並搭配學海飛颺獎學金。', color: '#1f5f53' },
  { id: 'uk', x: 378, y: 122, country: '英國・University of Essex 等校', program: 'GMBA 雙聯／三聯碩士 & 學士雙聯', detail: 'GMBA 可申請英國艾塞克斯大學 MSc Global Project Management 雙聯或三聯碩士學位。', color: '#1f5f53' },
  { id: 'fr', x: 394, y: 144, country: '法國・里昂天主教大學 ESDES', program: 'GMBA 雙聯碩士（每年 5 名僅繳靜宜學費）', detail: '含 6 個月歐洲跨國企業實習，高 CP 值取得臺灣與法國雙碩士學位。', color: '#2b547e' },
  { id: 'de', x: 416, y: 128, country: '德國合作大學', program: 'BIBA 商管雙聯與交換研修', detail: '深入歐洲最大經濟體體驗國際企業管理與跨文化商務實務。', color: '#1f5f53' },
  { id: 'jp', x: 682, y: 172, country: '日本多所姊妹校', program: '411 一學期／一學年交換研修', detail: '靜宜擁有豐富日本姊妹校資源，適合跨修日語與體驗東亞國際職場。', color: '#1f5f53' },
  { id: 'th', x: 605, y: 238, country: '泰國・曼谷與清邁', program: '國際學院海外產業見習團 & 泰北國際志工', detail: '2025 年辦理兩週產業暨社區見習團，並有泰北雙語教學海外志工隊。', color: '#8f4d28' },
  { id: 'ph', x: 654, y: 248, country: '菲律賓・巴科羅', program: '海外服務學習志工隊', detail: '結合設計思考與外語教學陪伴，深入當地社區實踐大學社會責任。', color: '#8f4d28' }
];

export function renderIslandGallery(islandId) {
  const sec = document.getElementById('island-gallery-section');
  const wrap = document.getElementById('island-gallery-strip');
  if (!sec || !wrap) return;
  const photos = CAMPUS_GALLERY.filter(p => p.islands.includes(islandId));
  wrap.textContent = '';
  if (!photos.length) { sec.hidden = true; return; }
  photos.forEach(p => {
    const fig = document.createElement('figure');
    fig.className = 'gallery-card';
    fig.innerHTML = `<img src="${p.src}" alt="${p.title}" loading="lazy"><figcaption><strong>${p.title}</strong><span>${p.caption}</span></figcaption>`;
    wrap.appendChild(fig);
  });
  sec.hidden = false;
}

export function initAdmissionsSuite(actions = {}) {
  const modal = document.getElementById('admissions-modal');
  const titleEl = document.getElementById('adm-modal-title');
  const bodyEl = document.getElementById('adm-modal-body');
  const closeBtn = document.getElementById('btn-close-adm');
  if (!modal || !bodyEl) return;

  if (closeBtn) closeBtn.onclick = () => { modal.hidden = true; };
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });

  // #1 1 分鐘適性選系測驗
  function openMajorQuiz() {
    let step = 0;
    const scores = { 'island-01': 0, 'island-02': 0, 'island-03': 0 };
    if (titleEl) titleEl.textContent = '高中生 1 分鐘適性選系測驗';

    function renderStep() {
      if (step < MAJOR_QUIZ_QS.length) {
        const cur = MAJOR_QUIZ_QS[step];
        bodyEl.innerHTML = `
          <div class="adm-progress">第 ${step + 1} 題 / 共 ${MAJOR_QUIZ_QS.length} 題</div>
          <h3 class="adm-q-title">${cur.q}</h3>
          <div class="adm-opt-list">
            ${cur.opts.map((o, idx) => `<button type="button" class="adm-opt-btn" data-idx="${idx}">${o.label}</button>`).join('')}
          </div>
        `;
        bodyEl.querySelectorAll('.adm-opt-btn').forEach(btn => {
          btn.onclick = () => {
            const opt = cur.opts[Number(btn.getAttribute('data-idx'))];
            Object.entries(opt.scores).forEach(([k, v]) => { scores[k] = (scores[k] || 0) + v; });
            step++;
            renderStep();
          };
        });
      } else {
        const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        const topId = ranked[0][0];
        const res = MAJOR_RESULTS[topId];
        bodyEl.innerHTML = `
          <div class="adm-result-card">
            <span class="acct-role-chip">最適合你的學程</span>
            <h3>${res.name}</h3>
            <p class="adm-res-tag">${res.tagline}</p>
            <p>${res.reason}</p>
            <div class="profile-actions">
              <button type="button" class="tool-btn primary" id="btn-fly-rec">立即飛往 ${res.code} 島深入了解</button>
              <button type="button" class="tool-btn ghost" id="btn-open-cmp-from-quiz">查看三學士比較表</button>
              <button type="button" class="tool-btn ghost" id="btn-retake-major">重新測驗</button>
            </div>
          </div>
        `;
        bodyEl.querySelector('#btn-fly-rec').onclick = () => {
          modal.hidden = true;
          if (actions.openIsland) actions.openIsland(topId);
        };
        bodyEl.querySelector('#btn-open-cmp-from-quiz').onclick = () => openCompareTable();
        bodyEl.querySelector('#btn-retake-major').onclick = () => openMajorQuiz();
      }
    }
    renderStep();
    modal.hidden = false;
  }

  // #2 一鍵學程橫向比較表
  function openCompareTable() {
    if (titleEl) titleEl.textContent = '靜宜國際學院・三學士與二碩士一鍵比較表';
    bodyEl.innerHTML = `
      <div class="teacher-table-wrap" style="max-height:62vh;">
        <table class="teacher-table cmp-table">
          <thead>
            <tr><th>比較項目</th><th>01 寰宇管理 BIBA</th><th>02 寰宇外語教育 GFLEP</th><th>03 智慧媒體 IMITA</th><th>04 GMBA / 05 GMET</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>辦公室</strong></td><td>方濟樓 108 室</td><td>方濟樓 210 室</td><td>方濟樓 106 室</td><td>108 室 / 210 室</td></tr>
            <tr><td><strong>授課特色</strong></td><td>全英語小班商管</td><td>全英語雙語教育＋AI/VR</td><td>中部唯一全英語媒體科技</td><td>全英語／跨域碩士共學</td></tr>
            <tr><td><strong>核心領域</strong></td><td>國際貿易、行銷、永續管理、數位商務</td><td>雙語教材、AR 眼鏡、AI 語言學習（116 更名）</td><td>影音敘事、AI 大數據、資訊視覺化、物聯網</td><td>GMBA 跨國管理 / GMET AI 教育科技</td></tr>
            <tr><td><strong>海外移動</strong></td><td>畢業前須赴非華語大學研修 1 年；美德英雙聯</td><td>411 交換、海外雙語實習與見習</td><td>交換、雙聯或企業實習一學期</td><td>法國 ESDES 雙聯 / 英國 Essex 雙三聯</td></tr>
            <tr><td><strong>職涯方向</strong></td><td>外商儲備幹部、國際行銷、貿易管理</td><td>雙語教師、EdTech 產品、數位教材研發</td><td>跨國影音製作、AI 數據媒體、社群策略</td><td>跨國企業高階主管、AI 教育研發顧問</td></tr>
          </tbody>
        </table>
      </div>
      <div class="profile-actions">
        <button type="button" class="tool-btn primary" id="btn-cmp-to-quiz">還沒決定？做 1 分鐘適性測驗</button>
        <button type="button" class="tool-btn ghost" id="btn-cmp-to-map">查看海外姊妹校地圖</button>
      </div>
    `;
    bodyEl.querySelector('#btn-cmp-to-quiz').onclick = () => openMajorQuiz();
    bodyEl.querySelector('#btn-cmp-to-map').onclick = () => openWorldMap();
    modal.hidden = false;
  }

  // #5 411 海外姊妹校互動世界地圖
  function openWorldMap() {
    if (titleEl) titleEl.textContent = '411 遊留學與全球姊妹校互動地圖';
    let selected = WORLD_PARTNERS[0];
    function draw() {
      const pins = WORLD_PARTNERS.map(p => `
        <g class="map-pin ${p.id === selected.id ? 'active' : ''}" data-pin="${p.id}" style="cursor:pointer;">
          <line x1="642" y1="215" x2="${p.x}" y2="${p.y}" stroke="rgba(31,95,83,0.32)" stroke-width="1.5" stroke-dasharray="4,3"/>
          <circle cx="${p.x}" cy="${p.y}" r="${p.id === selected.id ? 11 : 7.5}" fill="${p.color}" stroke="#fff" stroke-width="2.2"/>
          <text x="${p.x}" y="${p.y - 12}" text-anchor="middle" font-size="11" font-weight="700" fill="#1b2b30">${p.country.split('・')[0]}</text>
        </g>
      `).join('');

      bodyEl.innerHTML = `
        <div class="world-map-box">
          <svg viewBox="0 0 800 360" width="100%" xmlns="http://www.w3.org/2000/svg">
            <rect width="800" height="360" rx="12" fill="#e5f1f5"/>
            <!-- 簡潔幾何大陸輪廓 -->
            <path d="M75,85 L220,75 L255,155 L210,205 L145,200 L95,155 Z" fill="#d4e3d8" stroke="#b3c9ba"/>
            <path d="M210,220 L275,230 L260,325 L220,315 Z" fill="#d4e3d8" stroke="#b3c9ba"/>
            <path d="M355,80 L465,78 L480,158 L370,162 Z" fill="#d4e3d8" stroke="#b3c9ba"/>
            <path d="M375,172 L470,175 L465,295 L395,290 Z" fill="#d4e3d8" stroke="#b3c9ba"/>
            <path d="M475,85 L715,92 L725,215 L635,255 L545,235 L485,170 Z" fill="#d4e3d8" stroke="#b3c9ba"/>
            <path d="M625,270 L735,275 L725,335 L635,330 Z" fill="#d4e3d8" stroke="#b3c9ba"/>
            ${pins}
          </svg>
        </div>
        <div class="map-detail-card">
          <strong>${selected.country}</strong>
          <span class="acct-role-chip">${selected.program}</span>
          <p>${selected.detail}</p>
        </div>
      `;
      bodyEl.querySelectorAll('[data-pin]').forEach(el => {
        el.onclick = () => {
          selected = WORLD_PARTNERS.find(x => x.id === el.getAttribute('data-pin')) || selected;
          draw();
        };
      });
    }
    draw();
    modal.hidden = false;
  }

  return { openMajorQuiz, openCompareTable, openWorldMap };
}
