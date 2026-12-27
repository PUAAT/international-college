/**
 * main.js — 靜宜國際學院島 主入口模組
 * 整合 3D 場景、生活感、RPG 探索、即時氣象、搜尋、分類清單、問答、音效與資料來源。
 */
import * as THREE from 'three';
import * as sceneMod from './scene.js?v=25';
import * as livingMod from './living.js?v=25';
import * as rpgMod from './rpg.js?v=25';
import * as featuresMod from './features.js?v=25';
import { getLang, setLang, t, applyTranslations } from './i18n.js?v=25';
import { getNpcScenario, getExtraResident, getAnimalI18n, getBubbleUI } from './npc-i18n.js?v=25';
import { CAMPUS_UNITS, getHubUI, getIslandQuickLinks } from './campus-hub.js?v=25';
import { initAuthPortal, fetchCustomQuizzes, openLeaderboardModal, trackAnalyticsEvent } from './auth-portal.js?v=25';
import { initAdmissionsSuite, renderIslandGallery } from './admissions-suite.js?v=25';
import { playSfx, setupHoverPreviewCard, setupPhotoMode, setupAccessibilityControls } from './polish-fx.js?v=25';
import { ISLAND_CONTENT_I18N } from './island-content-i18n.js?v=25';

let contentData = null;
let lastTime = performance.now();
let musicPlaying = false;
let musicFadeTimer = null;
let npcVoiceEnabled = true;
let npcVoiceStopTimer = null;
let typewriterTimer = null;
let currentResidentChat = { info: null, lines: [], idx: 0 };
let activeBubbleState = null; // { kind: 'resident'|'animal'|'turtle', data }

// 32 秒 NPC 語音包對應聲線區段（秒）
const NPC_VOICE_SPRITES = {
  warm:   [0.05, 2.25],   // Marco, Ray（溫潤沉穩中音）
  bright: [2.35, 4.95],   // Hana, Bella（明亮開朗女聲）
  chirpy: [5.05, 7.75],   // Pixel, Mia（輕快活潑高音）
  gentle: [7.85, 10.65],  // Iris, Lyra（溫柔知性中音）
  deep:   [10.75, 13.75], // Leo, Claire, Ethan（沉穩低音）
  quirky: [13.85, 16.85], // Tom, Kai, Nova（活潑市集聲）
  bubble: [16.95, 21.15], // 動物／海龜／尼莫（柔和氣泡聲）
  robot:  [21.25, 26.20], // Nova-Bot（電子泡泡機械音）
};

// 真實靜宜校園互動情境劇本（對應各島駐點 NPC）
const NPC_SCENARIOS = {
  'Hana': {
    tag: '情境：高中生備審健檢・方濟樓新生服務站',
    color: '#b85e36',
    voice: 'bright',
    greeting: '嗨！歡迎來到高中生解惑島，我是 Hana 學姊。申請國際學院前有什麼最擔心的問題，都可以直接問我：',
    choices: [
      { q: '英文還不夠流利，念全英語會不會跟不上？', a: '完全不用怕！大一入學就有外語教學中心（FLC）的「英檢加強班」、每週 7 位中外師帶領的「英語角」跟 LiveABC 線上題庫，學長姐也會在自學社群陪你練習，一步步銜接起來。' },
      { q: '學習歷程檔案只寫「我喜歡英文」夠嗎？', a: '參考 ColleGo!（018073）的建議，千萬別只寫喜歡英文！可以放上簡報視覺化、短片剪輯、AI／VR 探索，或是英文演講、志工服務與 SDGs 專題反思，會非常加分。' },
      { q: '三個學士學程我該怎麼挑選？', a: '喜歡商管貿易與 2+2 雙聯選「01 寰宇管理」；對雙語教育結合 AI／VR 數位學習有興趣選「02 寰宇外語教育（116 更名教育科技與語言應用）」；想玩影音敘事與大數據選「03 智慧媒體」。' }
    ]
  },
  'Marco': {
    tag: '情境：方濟樓 108 室・選課與雙聯諮詢',
    color: '#1e5347',
    voice: 'warm',
    greeting: '你好，我是寰宇管理（BIBA）的 Marco。剛從方濟樓 108 室開完英文專題會，想了解商管雙聯或出國研修嗎？',
    choices: [
      { q: '大三真的每個人都會出國研修一年嗎？', a: '是的！我們畢業前須赴非華語大學研修一學年，除了歐美日姊妹校交換，也可以申請美國、德國、英國的 2+2 或 3+1 雙聯學位。' },
      { q: '除了商管，還能跨修什麼領域？', a: '學程設有六大跨領域學分學程，包含國際貿易行銷、永續管理、數位商務與品牌策略，而且是全英語小班授課。' }
    ]
  },
  'Pixel': {
    tag: '情境：方濟樓 106 室・影音與 AI 專題現場',
    color: '#c9943e',
    voice: 'chirpy',
    greeting: '哈囉！我是智慧媒體（IMITA）的 Pixel，剛剛才拍完校園短片！想聽聽中部唯一媒體全英語學程平常都在做什麼嗎？',
    choices: [
      { q: '平常怎麼跟外籍生一起做媒體專題？', a: '我們採小班與外籍生共學，從分鏡腳本、數位影音創作到社群整合行銷都一起腦力激盪，簡報跟討論全用英文，很有跨國團隊感！' },
      { q: '也會學到 AI 大數據跟物聯網嗎？', a: '會喔！課程橫跨新媒體創作、人工智慧與大數據分析、資訊視覺化與物聯網設計應用，畢業前還能選交換、雙聯或企業實習一學期。' }
    ]
  },
  'Iris': {
    tag: '情境：方濟樓 210 室・GMET 教育科技實驗室',
    color: '#45688a',
    voice: 'gentle',
    greeting: '你好，我是教育科技碩士（GMET）的 Iris。我們實驗室就在方濟樓 210 室，歡迎聊聊數位學習與 AI 教育研究。',
    choices: [
      { q: 'GMET 跟一般傳統教育所有什麼不同？', a: 'GMET 打破教育與資訊科系藩籬，聚焦 AI 學習環境、電腦輔助語言學習（CALL）、數位學習設計與學習科學，且同時招收本地生與國際研究生共學。' },
      { q: '非資訊本科背景也能申請 GMET 嗎？', a: '可以！只要對語言教學、數位教材設計或教育科技有熱忱，審查會看重歷年成績、自傳、研究計畫與面試表現。' }
    ]
  },
  'Leo': {
    tag: '情境：411 燈塔港・海外交換行前說明',
    color: '#214a46',
    voice: 'deep',
    greeting: '歡迎來到 411 燈塔港！我是領航員 Leo。靜宜最招牌的「411 遊留學」與 ISEP 交換網，你想先了解哪一塊？',
    choices: [
      { q: '411 與 ISEP 交換學費會不會很貴？', a: '透過靜宜 411 與 ISEP 國際交換網絡，交換期間可繳交靜宜母校相關費用，並搭配教育部學海飛颺／惜珠／築夢獎學金，大幅減輕出國負擔。' },
      { q: '如果先想短期體驗，有海外見習團嗎？', a: '有的！例如 2025 年就有泰國曼谷與清邁兩週產業暨社區見習團，實地走訪跨國機構與社區，非常適合作為第一次海外移動的起點。' }
    ]
  },
  'Nova-Bot': {
    tag: '情境：方濟樓智慧教室・VR / AR 體驗站',
    color: '#23594d',
    voice: 'robot',
    greeting: '嗶嗶！我是方濟樓智慧教室 AI 助教 Nova-Bot！今天要體驗 VR 沉浸教室還是 AR 雙語眼鏡呢？',
    choices: [
      { q: '高中生參訪可以實際體驗 VR 課程嗎？', a: '當然可以！國際學院定期開放高中團體參訪體驗 VR 教學演示與數位專題成果展，讓同學親手操作教育科技工具。' },
      { q: '智慧教室裡還有哪些前沿教學設備？', a: '除了 VR 頭戴裝置與 AR 雙語教學眼鏡，還配備互動平板智慧教室，並定期舉辦全球 AI 數位趨勢論壇與物聯網實作。' }
    ]
  },
  'Ray': {
    tag: '情境：方濟樓一樓大廳・校園導覽站',
    color: '#24564b',
    voice: 'warm',
    greeting: '歡迎來到靜宜國際學院方濟樓！我是校園導覽員 Ray，這棟紅磚圓塔建築就是所有全英語學程的起點。',
    choices: [
      { q: '國際學院辦公室跟各學程都在方濟樓嗎？', a: '都在這裡！學院辦公室在 107 室，智慧媒體在 106 室，寰宇管理與 GMBA 在 108 室，寰宇外語與 GMET 在 210 室。' },
      { q: '有哪些影片可以先快速認識學院？', a: '你可以直接點廣場右邊的「3D 影音看板」或底部「影音 33」，裡面整理了 33 支官方訪談、ColleGo! 與 411 嘉年華影片！' }
    ]
  },
  'Lyra': {
    tag: '情境：方濟樓 210 室・雙語與教育科技教室',
    color: '#2d6491',
    voice: 'gentle',
    greeting: '嗨！我是寰宇外語教育（116 學年度更名「教育科技與語言應用」）的 Lyra。想了解雙語教學怎麼結合 AI 與 VR 嗎？',
    choices: [
      { q: '我們學程畢業一定要考過 CEFR B2 嗎？', a: '是的，透過大一英檢自學平台、口語訓練與辯論統整課程，許多同學大一就順利通過 B2 門檻，影音牆裡也有學長姐的經驗訪談喔！' },
      { q: '為什麼 116 學年度會更名為教育科技與語言應用？', a: '因為課程早已跨足數位教材設計、AR 眼鏡雙語教學、VR 專題展與 AI 輔助語言學習，更名更能完整呈現我們的跨域特色。' }
    ]
  },
  'Claire': {
    tag: '情境：方濟樓 108 室・GMBA 跨國研討室',
    color: '#253c59',
    voice: 'deep',
    greeting: 'Hello! 我是 GMBA 寰宇管理碩士學程的 Claire。我們班上有來自歐美亞超過 15 個國家的同學，想了解雙聯或三聯碩士嗎？',
    choices: [
      { q: '法國 ESDES 雙聯碩士真的只要繳靜宜學費嗎？', a: '沒錯！每年有 5 個名額可赴法國里昂天主教大學 ESDES 攻讀雙聯碩士，僅需繳交靜宜學費，而且包含 6 個月歐洲跨國企業實習！' },
      { q: 'GMBA 還有英國雙聯或三聯學位嗎？', a: '有的，可申請英國 University of Essex（MSc Global Project Management）雙聯或三聯碩士，累積跨洲學歷與實務人脈。' }
    ]
  },
  'Mia': {
    tag: '情境：社會服務暖木館・海內外志工籌備營',
    color: '#8c3342',
    voice: 'chirpy',
    greeting: '你好！我是國際志工隊長 Mia。靜宜把服務學習融入設計思考，從沙鹿在地社區到海外志工隊都能把外語派上用場！',
    choices: [
      { q: '海外志工隊通常會前往哪些地方服務？', a: '我們曾組隊前往泰國北部與菲律賓巴科羅等地，進行雙語教學陪伴、文化交流與社區服務，是很難忘的成長經歷。' },
      { q: '在臺中本地也有社區服務機會嗎？', a: '有！「大手牽小手」等計畫會帶領學童進行英語繪本與多元文化體驗，讓外語學習更有溫度。' }
    ]
  },
  'Ethan': {
    tag: '情境：外語教學中心（FLC）・英語角咖啡座',
    color: '#1f5946',
    voice: 'deep',
    greeting: 'Welcome to English Corner! 我是外語教學中心助教 Ethan。想把英文口說練順或準備多益、雅思嗎？',
    choices: [
      { q: '英語角需要另外付費或程度很好才能參加嗎？', a: '完全免費且歡迎各種程度的同學！每週有 7 位中外籍老師輪流帶主題聊天，氣氛很輕鬆，開口幾次就不怕講英文了。' },
      { q: '學校內就能考英檢證照嗎？', a: '可以！FLC 定期舉辦 TOEIC、IELTS、Aptis 與劍橋領思校園考，還有英檢加強班與獎勵金，並輔導英國 City & Guilds 國際證照。' }
    ]
  }
};

function stopNpcVoice() {
  if (npcVoiceStopTimer) { clearTimeout(npcVoiceStopTimer); npcVoiceStopTimer = null; }
  const vAudio = document.getElementById('npc-voice-audio');
  if (vAudio && !vAudio.paused) vAudio.pause();
}

function playNpcVoice(voiceKey = 'warm') {
  if (!npcVoiceEnabled) return;
  const vAudio = document.getElementById('npc-voice-audio');
  if (!vAudio) return;
  const [startSec, endSec] = NPC_VOICE_SPRITES[voiceKey] || NPC_VOICE_SPRITES.warm;
  stopNpcVoice();
  try {
    vAudio.currentTime = startSec;
    vAudio.volume = 0.72;
    const p = vAudio.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
    const durMs = Math.max(600, Math.min(2600, (endSec - startSec) * 1000));
    npcVoiceStopTimer = setTimeout(() => {
      if (!vAudio.paused) vAudio.pause();
    }, durMs);
  } catch {}
}

function setBubbleTextTypewriter(elNode, text, voiceKey) {
  if (typewriterTimer) { clearInterval(typewriterTimer); typewriterTimer = null; }
  playNpcVoice(voiceKey);
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elNode.textContent = text;
    return;
  }
  elNode.textContent = '';
  let i = 0;
  typewriterTimer = setInterval(() => {
    i += 2;
    elNode.textContent = text.slice(0, i);
    if (i >= text.length) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
  }, 24);
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

async function bootstrap() {
  try {
    const res = await fetch('./data/content.json');
    if (!res.ok) throw new Error('無法讀取 content.json');
    contentData = await res.json();
  } catch (err) {
    console.error('載入失敗:', err);
    showWebGLError('無法載入網站資料檔案');
    return;
  }

  populateFallbackContent();
  populateSourcesModal();

  const canvas = document.getElementById('webgl-canvas');
  if (!canvas) return;

  try {
    sceneMod.init(canvas);
  } catch (e) {
    console.error('WebGL 初始化失敗:', e);
    showWebGLError();
    return;
  }

  const scene = sceneMod.getScene();
  const camera = sceneMod.getCamera();
  const renderer = sceneMod.getRenderer();

  livingMod.init(scene, camera, renderer, contentData);
  sceneMod.addDepartmentSignatureProps();
  rpgMod.init(scene, camera, contentData, (islandId) => openIslandPanel(islandId));
  featuresMod.init(scene, camera, renderer, contentData, {
    flyToIsland: (id) => sceneMod.flyToIsland(id),
    returnToOverview: () => sceneMod.returnToOverview(),
    setTimeOfDay: (m) => sceneMod.setTimeOfDay(m),
    getTimeMode: () => sceneMod.getTimeMode()
  });

  // 監聽系統減少動態偏好
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    sceneMod.setReducedMotion(true);
    livingMod.setReducedMotion(true);
    rpgMod.setReducedMotion(true);
    featuresMod.setReducedMotion(true);
  }

  // 手機自動切低畫質以維持流暢
  if (window.innerWidth <= 720) {
    sceneMod.enableLowQuality(true);
    livingMod.setQuality(false);
    const qLbl = document.getElementById('quality-status-label');
    if (qLbl) qLbl.textContent = '開';
  }

  sceneMod.onIslandClick((islandId) => {
    openIslandPanel(islandId);
    rpgMod.movePlayerTo(islandId);
  });

  livingMod.onResidentClick((info, pos) => showResidentBubble(info, pos));
  livingMod.onAnimalClick((type) => {
    playSfx('animal');
    rpgMod.markAnimalFound(type);
    showAnimalBubble(type);
  });

  setupRaycaster();
  setupToolbarEvents();
  setupVideoModal();
  setupCampusHubModal();
  initAuthPortal(contentData, rpgMod);
  setupRewardsModal();
  const admSuite = initAdmissionsSuite({
    openIsland: (id) => { sceneMod.flyToIsland(id); openIslandPanel(id); rpgMod.movePlayerTo(id); }
  });
  const photoCtrl = setupPhotoMode();
  const a11yCtrl = setupAccessibilityControls();
  setupHoverPreviewCard(contentData, () => rpgMod.getStampStats());

  const closeMenu = () => { const m = document.getElementById('more-menu'); if (m) m.hidden = true; };
  const bindMenu = (id, fn) => { const elB = document.getElementById(id); if (elB) elB.onclick = () => { closeMenu(); fn(); }; };
  bindMenu('btn-open-major-quiz', () => admSuite.openMajorQuiz());
  bindMenu('btn-open-compare', () => admSuite.openCompareTable());
  bindMenu('btn-open-worldmap', () => admSuite.openWorldMap());
  bindMenu('btn-open-leaderboard', () => openLeaderboardModal(''));
  bindMenu('btn-photo-mode', () => photoCtrl.enterPhoto());
  let seasonIdx = 0;
  const seasonModes = [['snow', '極地雪景'], ['sakura', '春季櫻花'], ['festive', '校慶慶典']];
  bindMenu('btn-season', () => {
    seasonIdx = (seasonIdx + 1) % seasonModes.length;
    sceneMod.setSeasonMode(seasonModes[seasonIdx][0]);
    const sl = document.getElementById('season-label');
    if (sl) sl.textContent = seasonModes[seasonIdx][1];
  });
  bindMenu('btn-toggle-hc', () => {
    const on = a11yCtrl.toggleHighContrast();
    const l = document.getElementById('hc-status-label'); if (l) l.textContent = on ? '開' : '關';
  });
  bindMenu('btn-toggle-lgfont', () => {
    const on = a11yCtrl.toggleLargeFont();
    const l = document.getElementById('lgfont-status-label'); if (l) l.textContent = on ? '開' : '關';
  });

  // #17 註冊 PWA Service Worker
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  setupLangToggle();
  setupMoreMenu();
  setupIslandPanel();
  setupSetupCard();
  setupPassportActions();
  setupBackpackModal();
  setupMascotGuide();
  setupSearchAndList();
  setupThemeAuto();
  setupClock();
  setupBackgroundMusic();
  setupVisitCounterAndGuestbook();
  applyTranslations();
  syncBagBadge();

  window.addEventListener('backpack-updated', syncBagBadge);
  window.addEventListener('lang-changed', () => {
    const bubble = document.getElementById('dialog-bubble');
    if (bubble && !bubble.hidden && activeBubbleState) {
      if (activeBubbleState.kind === 'resident') showResidentBubble(activeBubbleState.data);
      else if (activeBubbleState.kind === 'animal') showAnimalBubble(activeBubbleState.data);
      else if (activeBubbleState.kind === 'turtle') showTurtleBubble();
    }
  });

  // 開場運鏡（首次播放一次，其餘直接呈現清晰全景）
  const hasSeenIntro = localStorage.getItem('puisle_seen_intro');
  if (!hasSeenIntro && !prefersReduced) {
    sceneMod.startCinematicIntro(() => {
      localStorage.setItem('puisle_seen_intro', '1');
    });
  }

  requestAnimationFrame(gameLoop);

  // 首幀完成後淡出開場載入幕，並設定左下操作提示自動淡出與快捷鍵
  requestAnimationFrame(() => {
    const loader = document.getElementById('loading-screen');
    if (loader) loader.classList.add('done');
  });
  const navHint = document.getElementById('nav-hint');
  if (navHint) {
    const hideHint = () => navHint.classList.add('fade-out');
    setTimeout(hideHint, 7000);
    canvas.addEventListener('pointerdown', hideHint, { once: true });
  }
  setupKeyboardShortcuts();
}

function setupKeyboardShortcuts() {
  const presetKeys = { '1': 'overview', '2': 'francis', '3': 'masters', '4': 'bachelors', '5': 'harbor' };
  window.addEventListener('keydown', (e) => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (presetKeys[e.key]) {
      const id = presetKeys[e.key];
      document.querySelectorAll('[data-cam-preset]').forEach(b => b.classList.toggle('active', b.getAttribute('data-cam-preset') === id));
      document.getElementById('island-panel').hidden = true;
      sceneMod.flyToPreset(id);
    } else if (e.key === 'm' || e.key === 'M') {
      toggleBackgroundMusic();
    }
  });
}

function gameLoop(now) {
  requestAnimationFrame(gameLoop);
  if (document.hidden) { lastTime = now; return; }
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  const hour = new Date().getHours();
  const timeMode = sceneMod.getTimeMode();

  sceneMod.tick(dt);
  livingMod.tick(dt, timeMode, hour);
  rpgMod.tick(dt);
  featuresMod.tick(dt);
}

// ─────────────────────────────────────────────────────────────────────────────
// 射線點擊互動
// ─────────────────────────────────────────────────────────────────────────────
function setupRaycaster() {
  const canvas = document.getElementById('webgl-canvas');
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  canvas.addEventListener('click', (e) => {
    if (featuresMod.isWalkMode()) return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, sceneMod.getCamera());

    if (livingMod.checkClick(raycaster)) return;

    const hits = raycaster.intersectObjects(sceneMod.getScene().children, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj) {
        if (obj.userData?.isVideoBoard) { openVideoModal(); return; }
        if (obj.userData?.isDriftBottle) {
          if (obj.userData.bottleEntry) {
            showDriftBottleBubble(obj.userData.bottleEntry);
          } else if (window.IslandGuestbook) {
            window.IslandGuestbook.open();
          }
          return;
        }
        if (obj.userData?.isWeatherBoard) { openWeatherPanel(); return; }
        if (obj.userData?.isTurtle) { showTurtleBubble(); return; }
        obj = obj.parent;
      }
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 島嶼詳細檔案面板（完整官方公開整理資訊）
// ─────────────────────────────────────────────────────────────────────────────
export function openIslandPanel(islandId) {
  const panel = document.getElementById('island-panel');
  if (!panel) return;

  if (islandId === 'weather') { openWeatherPanel(); return; }

  const data = islandId === 'center'
    ? contentData.centerIsland
    : contentData.islands.find(i => i.id === islandId);
  if (!data) return;

  document.getElementById('island-eyebrow').textContent = data.group || '國際學院';
  const logoEl = document.getElementById('island-official-logo');
  if (logoEl) {
    if (data.logoUrl) {
      logoEl.hidden = false;
      logoEl.alt = `${data.officialName || data.name} 官方標誌`;
      logoEl.onerror = () => { logoEl.hidden = true; };
      logoEl.src = data.logoUrl;
    } else {
      logoEl.hidden = true;
      logoEl.removeAttribute('src');
    }
  }
  const curLang = getLang();
  const loc = (curLang !== 'zh' && ISLAND_CONTENT_I18N[islandId]) ? (ISLAND_CONTENT_I18N[islandId][curLang] || ISLAND_CONTENT_I18N[islandId].en) : null;
  panel.querySelector('.island-title').textContent = (curLang !== 'zh' && data.nameEn) ? data.nameEn : data.name;
  panel.querySelector('.island-subtitle').textContent = (curLang !== 'zh') ? data.name : (data.nameEn || '');
  panel.querySelector('.island-intro').textContent = (curLang !== 'zh' && data.introEn) ? data.introEn : (data.intro || '');
  panel.querySelector('.island-desc').textContent = (loc && loc.desc) ? loc.desc : (data.desc || '');
  document.getElementById('island-extra').textContent = `代表建築：${data.landmark || '方濟樓'}`;

  // #3 實景校園照片牆
  renderIslandGallery(islandId);

  // 結構化基本資訊格
  const factsGrid = document.getElementById('island-facts');
  factsGrid.textContent = '';
  (data.facts || []).forEach(f => {
    const cell = el('div', 'fact-cell');
    cell.append(el('dt', null, f.label), el('dd', null, f.value));
    factsGrid.appendChild(cell);
  });

  // 學習重點（支援 6 語系 #16）
  const pointsList = panel.querySelector('.island-points');
  pointsList.textContent = '';
  ((loc && loc.points) || data.points || []).forEach(pt => pointsList.appendChild(el('li', null, pt)));

  // 本島師資・公告・法規直達按鈕（參考靜宜觀光島設計，點擊直達該學程真實官網）
  const hubSec = document.getElementById('island-hub-section');
  const hubLinksEl = document.getElementById('island-hub-links');
  const hubHeading = document.getElementById('island-hub-heading');
  if (hubSec && hubLinksEl) {
    const lang = getLang();
    const hubUi = getHubUI(lang);
    const qLinks = getIslandQuickLinks(islandId, lang);
    hubLinksEl.textContent = '';
    if (qLinks.length) {
      if (hubHeading) hubHeading.textContent = hubUi.drawerHeading;
      qLinks.forEach(item => {
        const a = el('a', 'hub-link-pill', `${item.label} ↗`);
        a.href = item.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        hubLinksEl.appendChild(a);
      });
      hubSec.hidden = false;
    } else {
      hubSec.hidden = true;
    }
  }

  // 模組 / 課程架構 / 旗下單位
  const tracksSec = document.getElementById('island-tracks-section');
  const tracksList = document.getElementById('island-tracks');
  const tracksHeading = document.getElementById('island-tracks-heading');
  const trackItems = data.tracks || data.units || [];
  tracksList.textContent = '';
  if (trackItems.length) {
    tracksHeading.textContent = data.units ? '學院旗下單位' : '課程模組與學分學程';
    trackItems.forEach(t => tracksList.appendChild(el('li', null, t)));
    tracksSec.hidden = false;
  } else {
    tracksSec.hidden = true;
  }

  // 雙聯合作 / 實習管道
  const partnersSec = document.getElementById('island-partners-section');
  const partnersList = document.getElementById('island-partners');
  partnersList.textContent = '';
  if ((data.partners || []).length) {
    data.partners.forEach(p => partnersList.appendChild(el('li', null, p)));
    partnersSec.hidden = false;
  } else {
    partnersSec.hidden = true;
  }

  // 畢業門檻
  const gradSec = document.getElementById('island-grad-section');
  if (data.graduation) {
    document.getElementById('island-graduation').textContent = data.graduation;
    gradSec.hidden = false;
  } else {
    gradSec.hidden = true;
  }

  // 職涯方向
  const careerSec = document.getElementById('island-career-section');
  if (data.careers) {
    document.getElementById('island-careers').textContent = data.careers;
    careerSec.hidden = false;
  } else {
    careerSec.hidden = true;
  }

  // 高中生解惑互動 FAQ（僅於 island-10 顯示）
  const hsFaqSec = document.getElementById('island-hs-faq-section');
  const hsFaqList = document.getElementById('island-hs-faq-list');
  if (hsFaqSec && hsFaqList) {
    hsFaqList.textContent = '';
    if (islandId === 'island-10' && Array.isArray(contentData.highSchoolFaq) && contentData.highSchoolFaq.length) {
      contentData.highSchoolFaq.forEach((item, idx) => {
        const det = document.createElement('details');
        det.className = 'hs-faq-item';
        if (idx === 0) det.open = true;
        const sum = el('summary', null, item.q);
        const body = el('div', 'hs-faq-body');
        body.appendChild(el('p', null, item.a));
        if (item.islandId && item.islandId !== 'island-10') {
          const jBtn = el('button', 'hs-faq-jump', `前往了解：${getIslandName(item.islandId)}`);
          jBtn.onclick = () => {
            sceneMod.flyToIsland(item.islandId);
            openIslandPanel(item.islandId);
            rpgMod.movePlayerTo(item.islandId);
          };
          body.appendChild(jBtn);
        }
        det.append(sum, body);
        hsFaqList.appendChild(det);
      });
      hsFaqSec.hidden = false;
    } else {
      hsFaqSec.hidden = true;
    }
  }

  // 本島駐點 NPC 快速對話按鈕（確保手機與全景也能一鍵體驗語音情境）
  const talkNpcBtn = document.getElementById('btn-island-talk-npc');
  if (talkNpcBtn) {
    const islandNpcMap = {
      'center':    { name: 'Ray',      role: '方濟樓校園導覽員', island: 'center',    voice: 'warm' },
      'island-01': { name: 'Marco',    role: '寰宇管理學長',     island: 'island-01', voice: 'warm' },
      'island-02': { name: 'Lyra',     role: '寰宇外語教育學姊', island: 'island-02', voice: 'gentle' },
      'island-03': { name: 'Pixel',    role: '智慧媒體創作者',   island: 'island-03', voice: 'chirpy' },
      'island-04': { name: 'Claire',   role: 'GMBA 研究生',     island: 'island-04', voice: 'deep' },
      'island-05': { name: 'Iris',     role: 'GMET 碩士研究員',  island: 'island-05', voice: 'gentle' },
      'island-06': { name: 'Leo',      role: '411 遊留學領航員', island: 'island-06', voice: 'deep' },
      'island-07': { name: 'Mia',      role: '國際志工隊長',     island: 'island-07', voice: 'chirpy' },
      'island-08': { name: 'Ethan',    role: '英語角外師助教',   island: 'island-08', voice: 'deep' },
      'island-09': { name: 'Nova-Bot', role: '智慧教室 AI 助教', island: 'island-09', voice: 'robot' },
      'island-10': { name: 'Hana',     role: '高中生解惑學姊',   island: 'island-10', voice: 'bright' },
    };
    const npcInfo = islandNpcMap[islandId];
    if (npcInfo) {
      talkNpcBtn.hidden = false;
      talkNpcBtn.textContent = getLang() === 'zh' ? `與 ${npcInfo.name} 對話` : `${t('btnTalkNpc')} ${npcInfo.name}`;
      talkNpcBtn.onclick = () => {
        panel.hidden = true;
        showResidentBubble(npcInfo);
      };
    } else {
      talkNpcBtn.hidden = true;
    }
  }

  // 學程專屬宣傳影片按鈕
  const vidBtn = document.getElementById('btn-island-video');
  if (vidBtn) {
    if (data.videoId) {
      vidBtn.hidden = false;
      vidBtn.onclick = () => openVideoModal(data.videoId);
    } else {
      vidBtn.hidden = true;
    }
  }

  // 相關主題子島快速串聯
  const relSec = document.getElementById('island-related-section');
  const relWrap = document.getElementById('island-related-chips');
  if (relSec && relWrap) {
    relWrap.textContent = '';
    const relIds = data.related || [];
    if (relIds.length) {
      relIds.forEach(rid => {
        const btn = el('button', 'related-chip-btn', `前往：${getIslandName(rid)}`);
        btn.onclick = () => {
          sceneMod.flyToIsland(rid);
          openIslandPanel(rid);
          rpgMod.movePlayerTo(rid);
        };
        relWrap.appendChild(btn);
      });
      relSec.hidden = false;
    } else {
      relSec.hidden = true;
    }
  }

  // 來源標註
  const srcNote = document.getElementById('island-source-note');
  srcNote.textContent = '';
  if (data.sourceUrl) {
    srcNote.append('資料來源：');
    const a = el('a', null, data.sourceUrl);
    a.href = data.sourceUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    srcNote.append(a, `（查詢日期：${data.sourceDate || '2026-12-20'}）。非官方整理，最新規定請以原網站為準。`);
  }

  // 連結
  const linkBtn = panel.querySelector('.island-link-btn');
  if (data.link) {
    linkBtn.href = data.link;
    linkBtn.textContent = islandId === 'center' ? '前往國際學院官網' : `前往「${data.officialName || data.name}」官網`;
    linkBtn.hidden = false;
  } else {
    linkBtn.hidden = true;
  }

  const collegeLink = document.getElementById('island-college-link');
  if (collegeLink) {
    if (data.collegeLink) {
      collegeLink.href = data.collegeLink;
      collegeLink.hidden = false;
    } else {
      collegeLink.hidden = true;
    }
  }

  const challengeBtn = panel.querySelector('.btn-island-challenge');
  if (challengeBtn) {
    const need = contentData?.rpgRules?.centerUnlockStamps || 5;
    challengeBtn.textContent = islandId === 'center' ? `綜合測驗（需 ${need} 枚島章）` : '接受主題小測驗';
    challengeBtn.onclick = async () => {
      panel.hidden = true;
      const customQs = await fetchCustomQuizzes(islandId);
      rpgMod.openChallenge(islandId, customQs);
    };
  }

  // 打開面板即記錄探索集章、觸發粒子音效與匿名熱區統計
  rpgMod.markVisited(islandId);
  playSfx('stamp');
  sceneMod.spawnBurstParticles(islandId);
  trackAnalyticsEvent('island_open', islandId, getLang());

  panel.hidden = false;
  panel.setAttribute('aria-hidden', 'false');
  // 依主任建議：每次切換開啟新島嶼時，右側資料區自動捲回最上方
  panel.scrollTop = 0;
  requestAnimationFrame(() => { panel.scrollTop = 0; });
}

function setupIslandPanel() {
  const panel = document.getElementById('island-panel');
  if (!panel) return;
  panel.querySelector('.btn-close-panel').onclick = () => {
    panel.hidden = true;
    panel.setAttribute('aria-hidden', 'true');
    sceneMod.returnToOverview();
  };

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const more = document.getElementById('more-menu');
    if (more && !more.hidden) { more.hidden = true; document.getElementById('btn-more')?.setAttribute('aria-expanded', 'false'); return; }
    const styleM = document.getElementById('style-menu');
    if (styleM && !styleM.hidden) { styleM.hidden = true; return; }
    if (!panel.hidden) { panel.hidden = true; sceneMod.returnToOverview(); }
    closeBubbles();
    ['weather-panel', 'palette-panel', 'island-list-modal', 'search-modal', 'rpg-passport-panel', 'rewards-modal', 'video-modal', 'campus-hub-modal', 'account-modal', 'admissions-modal', 'bag-modal', 'sources-modal', 'guide-qa-modal', 'rpg-quiz-modal', 'rpg-cert-modal'].forEach(id => {
      const m = document.getElementById(id);
      if (m) m.hidden = true;
    });
    const vf = document.getElementById('video-player-iframe');
    if (vf) vf.src = 'about:blank';
  });
}

function openWeatherPanel() {
  const p = document.getElementById('weather-panel');
  if (p) p.hidden = false;
}

// ─────────────────────────────────────────────────────────────────────────────
// 對話泡泡（支援「再聊聊」輪換句）
// ─────────────────────────────────────────────────────────────────────────────
function showResidentBubble(info) {
  const bubble = document.getElementById('dialog-bubble');
  if (!bubble) return;
  activeBubbleState = { kind: 'resident', data: info };
  const lang = getLang();
  const ui = getBubbleUI(lang);
  const islandData = info.island === 'center'
    ? contentData.centerIsland
    : contentData.islands.find(i => i.id === info.island);
  const resObj = (islandData?.residents || []).find(r => r.name.includes(info.name))
    || islandData?.npc
    || { lines: [ui.defaultWelcome] };

  const scenario = getNpcScenario(info.name, lang);
  const extraRes = getExtraResident(info.name, lang);
  const displayRole = scenario?.role || extraRes?.role || info.role || '';
  const voiceKey = info.voice || scenario?.voice || 'warm';
  const lines = extraRes?.lines || (lang === 'zh' ? resObj.lines : [ui.defaultWelcome]) || [ui.defaultWelcome];
  currentResidentChat = { info, lines, idx: 0, voiceKey };

  // 角色高清三視圖頭像（若該角色有專屬設定圖頭像直接顯示，否則以圓點徽章備援）
  const portraitMap = {
    'Hana': 'assets/portraits/hana.jpg',
    'Marco': 'assets/portraits/marco.jpg',
    'Pixel': 'assets/portraits/pixel.jpg',
    'Iris': 'assets/portraits/iris.jpg',
    'Leo': 'assets/portraits/leo.jpg',
    'Nova-Bot': 'assets/portraits/novabot.jpg',
    'Lyra': 'assets/portraits/lyra.jpg',
    'Claire': 'assets/portraits/claire.jpg',
    'Mia': 'assets/portraits/mia.jpg',
    'Ethan': 'assets/portraits/ethan.jpg',
  };
  const portraitEl = document.getElementById('bubble-portrait');
  const dot = document.getElementById('bubble-avatar-dot');
  const pSrc = portraitMap[info.name];
  if (portraitEl && pSrc) {
    portraitEl.src = pSrc;
    portraitEl.alt = info.name;
    portraitEl.hidden = false;
    if (dot) dot.hidden = true;
  } else {
    if (portraitEl) portraitEl.hidden = true;
    if (dot) {
      dot.hidden = false;
      dot.textContent = info.name.slice(0, 1).toUpperCase();
      dot.style.background = scenario?.color || '#1e5f53';
    }
  }
  const tagEl = document.getElementById('bubble-scenario-tag');
  if (tagEl) tagEl.textContent = scenario?.tag || `${displayRole} · ${ui.liveInteract}`;

  const voiceBtn = document.getElementById('bubble-voice-btn');
  if (voiceBtn) {
    voiceBtn.textContent = npcVoiceEnabled ? ui.voiceOn : ui.voiceOff;
    voiceBtn.classList.toggle('active', npcVoiceEnabled);
    voiceBtn.onclick = () => {
      npcVoiceEnabled = !npcVoiceEnabled;
      const curUi = getBubbleUI(getLang());
      voiceBtn.textContent = npcVoiceEnabled ? curUi.voiceOn : curUi.voiceOff;
      voiceBtn.classList.toggle('active', npcVoiceEnabled);
      if (npcVoiceEnabled) playNpcVoice(voiceKey);
      else stopNpcVoice();
    };
  }

  bubble.querySelector('.bubble-name').textContent = `${info.name} · ${displayRole}`;
  const textEl = bubble.querySelector('.bubble-text');
  setBubbleTextTypewriter(textEl, scenario ? scenario.greeting : lines[0], voiceKey);

  // 真實校園互動情境選項（全 6 語系）
  const choicesWrap = document.getElementById('bubble-choices');
  if (choicesWrap) {
    choicesWrap.textContent = '';
    if (scenario && scenario.choices) {
      scenario.choices.forEach(ch => {
        const label = (lang === 'zh' || lang === 'ja') ? `「${ch.q}」` : `“${ch.q}”`;
        const btn = el('button', 'bubble-choice-btn', label);
        btn.onclick = () => setBubbleTextTypewriter(textEl, ch.a, voiceKey);
        choicesWrap.appendChild(btn);
      });
    }
  }

  const chatBtn = document.getElementById('bubble-chat-btn');
  if (chatBtn) {
    chatBtn.textContent = ui.chatMore;
    chatBtn.hidden = lines.length <= 1;
    chatBtn.onclick = () => {
      currentResidentChat.idx = (currentResidentChat.idx + 1) % currentResidentChat.lines.length;
      setBubbleTextTypewriter(textEl, currentResidentChat.lines[currentResidentChat.idx], voiceKey);
    };
  }

  const tradeBtn = bubble.querySelector('.bubble-trade-btn');
  const tradeRule = contentData.trades.find(t => t.islandId === info.island);
  if (tradeRule && tradeBtn) {
    tradeBtn.hidden = false;
    tradeBtn.textContent = `${ui.tradePrefix} ${tradeRule.from} → ${tradeRule.to}`;
    tradeBtn.onclick = () => {
      const res = livingMod.executeTrade(tradeRule.from, tradeRule.to);
      const curUi = getBubbleUI(getLang());
      setBubbleTextTypewriter(textEl, res.success
        ? curUi.tradeSuccess(tradeRule.to)
        : curUi.tradeNeed(tradeRule.from), voiceKey);
    };
  } else if (tradeBtn) {
    tradeBtn.hidden = true;
  }

  const challengeBtn = bubble.querySelector('.bubble-challenge-btn');
  if (challengeBtn) {
    challengeBtn.textContent = ui.quizBtn;
    challengeBtn.hidden = !rpgMod.isRPGMode();
    challengeBtn.onclick = () => {
      bubble.hidden = true;
      stopNpcVoice();
      rpgMod.openChallenge(info.island);
    };
  }

  bubble.hidden = false;
}

function showAnimalBubble(type) {
  const bubble = document.getElementById('dialog-bubble');
  if (!bubble) return;
  activeBubbleState = { kind: 'animal', data: type };
  const lang = getLang();
  const ui = getBubbleUI(lang);
  const a = getAnimalI18n(type, lang) || contentData.animals.find(an => an.id === type) || { name: 'Animal', line: 'Hi!' };
  const portraitEl = document.getElementById('bubble-portrait');
  if (portraitEl) portraitEl.hidden = true;
  const dot = document.getElementById('bubble-avatar-dot');
  if (dot) { dot.hidden = false; dot.textContent = a.name.slice(0, 1).toUpperCase(); dot.style.background = '#3d7b8c'; }
  const tagEl = document.getElementById('bubble-scenario-tag');
  if (tagEl) tagEl.textContent = ui.animalTag;
  const voiceBtn = document.getElementById('bubble-voice-btn');
  if (voiceBtn) voiceBtn.textContent = npcVoiceEnabled ? ui.voiceOn : ui.voiceOff;
  const choicesWrap = document.getElementById('bubble-choices');
  if (choicesWrap) choicesWrap.textContent = '';
  bubble.querySelector('.bubble-name').textContent = a.name;
  setBubbleTextTypewriter(bubble.querySelector('.bubble-text'), a.line, 'bubble');
  document.getElementById('bubble-chat-btn').hidden = true;
  bubble.querySelector('.bubble-trade-btn').hidden = true;
  bubble.querySelector('.bubble-challenge-btn').hidden = true;
  bubble.hidden = false;
}

function showTurtleBubble() {
  const bubble = document.getElementById('dialog-bubble');
  if (!bubble) return;
  activeBubbleState = { kind: 'turtle', data: null };
  const lang = getLang();
  const ui = getBubbleUI(lang);
  const portraitEl = document.getElementById('bubble-portrait');
  if (portraitEl) portraitEl.hidden = true;
  const dot = document.getElementById('bubble-avatar-dot');
  if (dot) { dot.hidden = false; dot.textContent = ui.turtleName.slice(0, 1).toUpperCase(); dot.style.background = '#2e6b38'; }
  const tagEl = document.getElementById('bubble-scenario-tag');
  if (tagEl) tagEl.textContent = ui.turtleTag;
  const choicesWrap = document.getElementById('bubble-choices');
  if (choicesWrap) choicesWrap.textContent = '';
  bubble.querySelector('.bubble-name').textContent = ui.turtleName;
  setBubbleTextTypewriter(bubble.querySelector('.bubble-text'), ui.turtleLine(featuresMod.getTurtleNextStop()), 'bubble');
  document.getElementById('bubble-chat-btn').hidden = true;
  bubble.querySelector('.bubble-trade-btn').hidden = true;
  bubble.querySelector('.bubble-challenge-btn').hidden = true;
  bubble.hidden = false;
}

function showDriftBottleBubble(entry) {
  const bubble = document.getElementById('dialog-bubble');
  if (!bubble) return;
  const portraitEl = document.getElementById('bubble-portrait');
  if (portraitEl) portraitEl.hidden = true;
  const dot = document.getElementById('bubble-avatar-dot');
  if (dot) { dot.hidden = false; dot.textContent = '信'; dot.style.background = '#1e5f53'; }
  const tagEl = document.getElementById('bubble-scenario-tag');
  if (tagEl) tagEl.textContent = '永久海面漂流信';
  const choicesWrap = document.getElementById('bubble-choices');
  if (choicesWrap) choicesWrap.textContent = '';
  const dateStr = entry.at ? new Date(entry.at).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei' }) : '';
  bubble.querySelector('.bubble-name').textContent = `海面漂流信・${entry.name}`;
  bubble.querySelector('.bubble-text').textContent = `${entry.message || '到此一遊，在靜宜國際學院島留下足跡！'}${entry.island ? `（${entry.island}${dateStr ? '・' + dateStr : ''}）` : ''}`;
  const chatBtn = document.getElementById('bubble-chat-btn');
  chatBtn.hidden = false;
  chatBtn.textContent = '我也投一封漂流信';
  chatBtn.onclick = () => {
    bubble.hidden = true;
    chatBtn.textContent = '再聊聊';
    if (window.IslandGuestbook) window.IslandGuestbook.open();
  };
  bubble.querySelector('.bubble-trade-btn').hidden = true;
  bubble.querySelector('.bubble-challenge-btn').hidden = true;
  bubble.hidden = false;
}

function closeBubbles() {
  stopNpcVoice();
  if (typewriterTimer) { clearInterval(typewriterTimer); typewriterTimer = null; }
  const b = document.getElementById('dialog-bubble');
  if (b) b.hidden = true;
}

// ─────────────────────────────────────────────────────────────────────────────
// 工具列與次要浮出選單
// ─────────────────────────────────────────────────────────────────────────────
function setupToolbarEvents() {
  document.getElementById('btn-goto-hs')?.addEventListener('click', () => {
    sceneMod.flyToIsland('island-10');
    openIslandPanel('island-10');
    rpgMod.movePlayerTo('island-10');
  });

  // 視角快速切換列（全島 / 方濟廣場 / 雙碩士峰 / 三學士灣 / 燈塔港）
  document.querySelectorAll('[data-cam-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-cam-preset');
      document.querySelectorAll('[data-cam-preset]').forEach(b => b.classList.toggle('active', b === btn));
      document.getElementById('island-panel').hidden = true;
      sceneMod.flyToPreset(preset);
    });
  });

  document.getElementById('btn-reset-view')?.addEventListener('click', () => {
    document.getElementById('more-menu').hidden = true;
    document.getElementById('island-panel').hidden = true;
    sceneMod.returnToOverview();
  });

  const modalList = document.getElementById('island-list-modal');
  document.getElementById('btn-open-list')?.addEventListener('click', () => {
    document.getElementById('more-menu').hidden = true;
    modalList.hidden = false;
  });
  modalList?.querySelector('.btn-close-modal')?.addEventListener('click', () => { modalList.hidden = true; });

  const modalSearch = document.getElementById('search-modal');
  document.getElementById('btn-open-search')?.addEventListener('click', () => {
    document.getElementById('more-menu').hidden = true;
    modalSearch.hidden = false;
    document.getElementById('search-input')?.focus();
  });
  modalSearch?.querySelector('.btn-close-modal')?.addEventListener('click', () => { modalSearch.hidden = true; });

  const modalPassport = document.getElementById('rpg-passport-panel');
  document.getElementById('btn-open-passport')?.addEventListener('click', () => {
    rpgMod.updatePassportUI();
    modalPassport.hidden = false;
  });
  modalPassport?.querySelector('.btn-close-panel')?.addEventListener('click', () => { modalPassport.hidden = true; });

  const modalPalette = document.getElementById('palette-panel');
  modalPalette?.querySelector('.btn-close-panel')?.addEventListener('click', () => { modalPalette.hidden = true; });

  const weatherP = document.getElementById('weather-panel');
  weatherP?.querySelector('.btn-close-panel')?.addEventListener('click', () => { weatherP.hidden = true; });
  document.getElementById('city-select')?.addEventListener('change', (e) => {
    featuresMod.fetchWeatherData(e.target.value);
  });

  document.getElementById('dialog-bubble')?.querySelector('.bubble-close')?.addEventListener('click', closeBubbles);
  document.getElementById('btn-close-quiz')?.addEventListener('click', () => { document.getElementById('rpg-quiz-modal').hidden = true; });
  document.getElementById('btn-close-cert')?.addEventListener('click', () => { document.getElementById('rpg-cert-modal').hidden = true; });
}

function setupVideoModal() {
  const modal = document.getElementById('video-modal');
  const closeBtn = document.getElementById('btn-close-videos');
  const iframe = document.getElementById('video-player-iframe');
  if (!modal) return;

  document.getElementById('btn-open-videos')?.addEventListener('click', () => openVideoModal());
  const vBadge = document.getElementById('video-count-badge');
  if (vBadge && contentData?.videos) vBadge.textContent = String(contentData.videos.length);
  closeBtn?.addEventListener('click', () => {
    modal.hidden = true;
    if (iframe) iframe.src = 'about:blank';
  });
}

function openVideoModal(targetVideoId) {
  const modal = document.getElementById('video-modal');
  const tabsWrap = document.getElementById('video-filter-tabs');
  const listWrap = document.getElementById('video-list');
  const iframe = document.getElementById('video-player-iframe');
  const nowTitle = document.getElementById('video-now-title');
  const nowSource = document.getElementById('video-now-source');
  const openYt = document.getElementById('video-open-yt');
  const videos = contentData?.videos || [];
  if (!modal || !videos.length) return;

  let activeCat = '全部';
  let currentVid = videos.find(v => v.id === targetVideoId) || videos[0];

  const selectVideo = (v) => {
    currentVid = v;
    if (iframe) iframe.src = `https://www.youtube-nocookie.com/embed/${v.ytId}?rel=0`;
    if (nowTitle) nowTitle.textContent = v.title;
    if (nowSource) nowSource.textContent = `分類：${v.category}｜資料來源：${v.source}`;
    if (openYt) openYt.href = v.url;
    listWrap.querySelectorAll('.video-item-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-vid') === v.id);
    });
  };

  const renderList = () => {
    listWrap.textContent = '';
    videos
      .filter(v => activeCat === '全部' || v.category === activeCat)
      .forEach(v => {
        const btn = el('button', `video-item-btn${v.id === currentVid.id ? ' active' : ''}`);
        btn.setAttribute('data-vid', v.id);
        btn.append(el('span', 'video-item-cat', v.category), el('span', 'video-item-title', v.title));
        btn.onclick = () => selectVideo(v);
        listWrap.appendChild(btn);
      });
  };

  const cats = ['全部', ...new Set(videos.map(v => v.category))];
  tabsWrap.textContent = '';
  cats.forEach(c => {
    const tab = el('button', `filter-tab${c === activeCat ? ' active' : ''}`, c);
    tab.setAttribute('role', 'tab');
    tab.onclick = () => {
      activeCat = c;
      tabsWrap.querySelectorAll('.filter-tab').forEach(b => b.classList.toggle('active', b === tab));
      renderList();
    };
    tabsWrap.appendChild(tab);
  });

  renderList();
  selectVideo(currentVid);
  // 開啟 YouTube 影片看板時自動暫停背景鋼琴音樂，避免重疊
  if (musicPlaying) toggleBackgroundMusic(false);
  modal.hidden = false;
}

function setupRewardsModal() {
  const modal = document.getElementById('rewards-modal');
  if (!modal) return;
  const open = () => {
    rpgMod.renderRewardsModal();
    modal.hidden = false;
  };
  document.getElementById('btn-open-rewards')?.addEventListener('click', open);
  document.getElementById('btn-passport-to-rewards')?.addEventListener('click', () => {
    document.getElementById('rpg-passport-panel').hidden = true;
    open();
  });
  document.getElementById('btn-close-rewards')?.addEventListener('click', () => { modal.hidden = true; });
}

function setupLangToggle() {
  const sel = document.getElementById('lang-select');
  if (!sel) return;
  sel.value = getLang();
  sel.addEventListener('change', (e) => {
    setLang(e.target.value);
    const pillLbl = document.getElementById('music-pill-label');
    if (pillLbl) pillLbl.textContent = musicPlaying ? t('musicOn') : t('musicOff');
  });
  setLang(getLang());
}

function setupMoreMenu() {
  const btnMore = document.getElementById('btn-more');
  const moreMenu = document.getElementById('more-menu');
  if (!btnMore || !moreMenu) return;

  btnMore.onclick = (e) => {
    e.stopPropagation();
    moreMenu.hidden = !moreMenu.hidden;
    btnMore.setAttribute('aria-expanded', String(!moreMenu.hidden));
  };

  document.addEventListener('click', (e) => {
    if (!moreMenu.hidden && !moreMenu.contains(e.target) && e.target !== btnMore) {
      moreMenu.hidden = true;
      btnMore.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('btn-style')?.addEventListener('click', () => {
    moreMenu.hidden = true;
    const sm = document.getElementById('style-menu');
    if (sm) sm.hidden = false;
  });

  document.getElementById('btn-palette')?.addEventListener('click', () => {
    moreMenu.hidden = true;
    document.getElementById('palette-panel').hidden = false;
  });

  document.getElementById('btn-wish')?.addEventListener('click', () => {
    moreMenu.hidden = true;
    featuresMod.triggerMeteorShower?.();
  });

  document.getElementById('btn-replay-intro')?.addEventListener('click', () => {
    moreMenu.hidden = true;
    sceneMod.startCinematicIntro();
  });

  let reduced = false;
  document.getElementById('btn-toggle-motion')?.addEventListener('click', () => {
    reduced = !reduced;
    sceneMod.setReducedMotion(reduced);
    livingMod.setReducedMotion(reduced);
    rpgMod.setReducedMotion(reduced);
    featuresMod.setReducedMotion(reduced);
    document.getElementById('motion-status-label').textContent = reduced ? '開' : '關';
  });

  let lowQ = window.innerWidth <= 720;
  document.getElementById('btn-toggle-quality')?.addEventListener('click', () => {
    lowQ = !lowQ;
    sceneMod.enableLowQuality(lowQ);
    livingMod.setQuality(!lowQ);
    document.getElementById('quality-status-label').textContent = lowQ ? '開' : '關';
  });

  document.getElementById('btn-open-sources')?.addEventListener('click', () => {
    moreMenu.hidden = true;
    document.getElementById('sources-modal').hidden = false;
  });
  document.getElementById('btn-close-sources')?.addEventListener('click', () => {
    document.getElementById('sources-modal').hidden = true;
  });
}

function setupSetupCard() {
  const card = document.getElementById('rpg-setup-modal');
  if (!card) return;
  document.getElementById('btn-browse-only')?.addEventListener('click', () => {
    card.hidden = true;
  });
  document.getElementById('btn-start-rpg')?.addEventListener('click', () => {
    const name = document.getElementById('setup-nickname').value.trim() || '方濟旅人';
    const style = document.querySelector('input[name="setup-style"]:checked')?.value || 'explorer';
    rpgMod.createAdventurer(name, style);
    card.hidden = true;
  });
}

function setupPassportActions() {
  document.getElementById('btn-copy-save')?.addEventListener('click', async () => {
    const input = document.getElementById('save-code-input');
    const msg = document.getElementById('save-code-msg');
    if (!input.value) { msg.textContent = '目前尚無冒險者存檔，請先建立角色。'; return; }
    try {
      await navigator.clipboard.writeText(input.value);
      msg.textContent = '已複製接關碼。';
    } catch {
      input.select();
      msg.textContent = '請手動複製上方代碼。';
    }
  });

  document.getElementById('btn-restore-save')?.addEventListener('click', () => {
    const input = document.getElementById('save-code-input');
    const msg = document.getElementById('save-code-msg');
    try {
      const data = rpgMod.restoreSaveCode(input.value.trim());
      msg.textContent = `已還原「${data.name}」的探索進度。`;
      rpgMod.updatePassportUI();
    } catch (err) {
      msg.textContent = err.message || '接關碼格式不正確。';
    }
  });
}

function setupBackpackModal() {
  const modal = document.getElementById('bag-modal');
  document.getElementById('btn-open-bag')?.addEventListener('click', () => {
    renderBackpack();
    modal.hidden = false;
  });
  document.getElementById('btn-close-bag')?.addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('btn-clear-bag')?.addEventListener('click', () => {
    livingMod.clearBackpack();
    renderBackpack();
  });
}

function syncBagBadge() {
  const bag = livingMod.getBackpack();
  const total = Object.values(bag).reduce((a, b) => a + b, 0);
  const badge = document.getElementById('bag-count');
  if (badge) badge.textContent = String(total);
}

function renderBackpack() {
  const box = document.getElementById('bag-items');
  if (box) {
    box.textContent = '';
    const bag = livingMod.getBackpack();
    Object.entries(bag).forEach(([item, count]) => {
      if (count > 0) box.appendChild(el('span', 'bag-slot', `${item} × ${count}`));
    });
  }
  const chain = document.getElementById('trade-chain-list');
  if (chain) {
    chain.textContent = '';
    (contentData.trades || []).forEach(t => {
      chain.appendChild(el('div', null, `${t.from} → ${t.to}（${t.hint}）`));
    });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 地點清單（含分類頁籤）與關鍵字搜尋
// ─────────────────────────────────────────────────────────────────────────────
function setupSearchAndList() {
  const listContainer = document.querySelector('#island-list-modal .list-items');
  const tabsWrap = document.getElementById('list-filter-tabs');
  if (!listContainer || !tabsWrap) return;

  const allItems = [
    { ...contentData.centerIsland, category: '學院總覽' },
    ...contentData.islands.map(i => ({ ...i, category: i.group.split('、')[0] })),
    { id: 'weather', name: '天氣看板小島', intro: '顯示全臺 22 縣市即時氣象與五日預報（Open-Meteo）。', landmark: '氣象看板', category: '即時資訊' }
  ];

  const categories = ['全部', ...new Set(allItems.map(i => i.category))];
  let activeCat = '全部';

  const renderList = () => {
    listContainer.textContent = '';
    allItems
      .filter(i => activeCat === '全部' || i.category === activeCat)
      .forEach(item => {
        const card = el('article', 'list-island-card');
        card.append(el('h3', null, item.name));
        card.append(el('p', 'list-card-intro', item.intro || item.desc || ''));
        const footer = el('div', 'list-card-footer');
        footer.append(el('span', 'list-card-tag', item.landmark || item.category));
        const btn = el('button', 'list-goto-btn', '前往');
        btn.onclick = () => {
          document.getElementById('island-list-modal').hidden = true;
          sceneMod.flyToIsland(item.id);
          openIslandPanel(item.id);
          rpgMod.movePlayerTo(item.id);
        };
        footer.appendChild(btn);
        card.appendChild(footer);
        listContainer.appendChild(card);
      });
  };

  tabsWrap.textContent = '';
  categories.forEach(cat => {
    const tab = el('button', `filter-tab${cat === '全部' ? ' active' : ''}`, cat);
    tab.setAttribute('role', 'tab');
    tab.onclick = () => {
      activeCat = cat;
      tabsWrap.querySelectorAll('.filter-tab').forEach(b => b.classList.toggle('active', b === tab));
      renderList();
    };
    tabsWrap.appendChild(tab);
  });
  renderList();

  // 全文關鍵字搜尋（涵蓋辦公室、電話、學分學程、雙聯、課程）
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  if (searchInput && searchResults) {
    searchInput.oninput = (e) => {
      const q = e.target.value.trim().toLowerCase();
      searchResults.textContent = '';
      if (!q) return;

      const haystackItems = [contentData.centerIsland, ...contentData.islands];
      const matched = [];
      haystackItems.forEach(isl => {
        const blob = [
          isl.name, isl.officialName, isl.nameEn, isl.intro, isl.desc, isl.landmark, isl.graduation, isl.careers,
          ...(isl.points || []), ...(isl.tracks || []), ...(isl.partners || []), ...(isl.units || []),
          ...(isl.facts || []).map(f => `${f.label} ${f.value}`)
        ].filter(Boolean).join(' ').toLowerCase();
        if (blob.includes(q)) matched.push(isl);
      });

      if (!matched.length) {
        searchResults.appendChild(el('p', 'modal-desc', '找不到符合的島嶼或內容。'));
        return;
      }

      matched.forEach(item => {
        const row = el('div', 'search-item');
        row.append(el('strong', null, item.name), el('span', null, item.intro || ''));
        row.onclick = () => {
          document.getElementById('search-modal').hidden = true;
          sceneMod.flyToIsland(item.id);
          openIslandPanel(item.id);
        };
        searchResults.appendChild(row);
      });
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 尼莫校園導覽問答（純前端關鍵字比對，附出處）
// ─────────────────────────────────────────────────────────────────────────────
function setupMascotGuide() {
  const modal = document.getElementById('guide-qa-modal');
  const input = document.getElementById('qa-input');
  const answerBox = document.getElementById('qa-answer');
  if (!modal || !input || !answerBox) return;

  document.getElementById('mascot-guide-pill')?.addEventListener('click', () => { modal.hidden = !modal.hidden; });
  modal.querySelector('.btn-close-modal')?.addEventListener('click', () => { modal.hidden = true; });

  const runQA = (raw) => {
    const q = raw.trim().toLowerCase();
    if (!q) return;

    let ans = '靜宜國際學院位於方濟樓，包含寰宇管理、寰宇外語教育與智慧媒體與創新科技應用三個學士學程，歡迎點選各島查閱詳細資料。';
    let targetId = 'center';

    if (q.includes('gmet') || q.includes('教育科技碩士') || q.includes('數位學習')) {
      ans = '教育科技碩士學位學程（GMET）位於方濟樓 210 室（分機 19251–19252），聚焦 AI 學習環境、數位學習設計、電腦輔助語言學習（CALL）與學習科學，招收本國與國際生。';
      targetId = 'island-05';
    } else if (q.includes('高中') || q.includes('學習歷程') || q.includes('collego') || q.includes('選系') || q.includes('面試') || q.includes('備審')) {
      ans = '高中生解惑島整理自 ColleGo!（018073）與官方新生問答：申請學習歷程切忌只寫「喜歡英文」，應展現科技媒體作品、跨文化溝通與系統思考，並可透過 411 制度控制出國花費。';
      targetId = 'island-10';
    } else if (q.includes('碩士') || q.includes('gmba') || q.includes('三聯') || q.includes('esdes') || q.includes('essex')) {
      ans = '寰宇管理碩士（GMBA）匯聚逾 15 國籍研究生，全英語授課，可申請法國 ESDES 僅繳靜宜學費雙聯碩士（含 6 個月跨國實習）或英國 Essex 雙聯／三聯碩士。';
      targetId = 'island-04';
    } else if (q.includes('411') || q.includes('isep') || q.includes('acuca') || q.includes('見習') || q.includes('泰國') || q.includes('交換') || q.includes('交流')) {
      ans = '靜宜推動「411 遊留學」制度，並為 ISEP 會員校，提供雙聯學制、姊妹校交換、學海築夢海外實習與 2025 泰國曼谷及清邁兩週產業暨社區見習團。';
      targetId = 'island-06';
    } else if (q.includes('志工') || q.includes('服務') || q.includes('社區') || q.includes('菲律賓') || q.includes('泰北')) {
      ans = '靜宜自 93 學年度列「服務學習」為共同必修並導入設計思考，國際學院學生深入在地社區「大手牽小手」，並組隊赴泰國北部與菲律賓巴科羅等地擔任海外志工。';
      targetId = 'island-07';
    } else if (q.includes('英語角') || q.includes('英檢') || q.includes('證照') || q.includes('研習') || q.includes('flc') || q.includes('city')) {
      ans = '外語教學中心（FLC）與國際教育中心（IEC）提供英檢加強班與獎勵金、每週 7 位中外師帶領的英語角、TOEIC／IELTS／Aptis／劍橋領思校園考，並輔導英國 City & Guilds A 級證照。';
      targetId = 'island-08';
    } else if (q.includes('vr') || q.includes('ar') || q.includes('平板') || q.includes('機器人') || q.includes('科技') || q.includes('智慧教室')) {
      ans = '科技支持島整合 VR 教學演示、高中參訪 VR 體驗、AR 眼鏡雙語教學、互動平板智慧教室、全球數位趨勢論壇（AI 應用）與物聯網／教育機器人探索。';
      targetId = 'island-09';
    } else if (q.includes('管理') || q.includes('雙聯') || q.includes('2+2') || q.includes('3+1') || q.includes('biba') || q.includes('ibap') || q.includes('108')) {
      ans = '寰宇管理學士學位學程位於方濟樓 108 室（分機 19221），採全英語專業授課，畢業前須赴非華語大學研修一學年，並提供美、德、英 2+2／3+1 雙聯學制。';
      targetId = 'island-01';
    } else if (q.includes('外語') || q.includes('教育') || q.includes('cefr') || q.includes('b2') || q.includes('sdgs') || q.includes('gflep') || q.includes('210')) {
      ans = '寰宇外語教育學程位於方濟樓 210 室（分機 19251–19252），結合 AI／VR／AR 與 SDGs 議題，畢業門檻為 CEFR B2，116 學年度起將更名為「教育科技與語言應用學士學位學程」。';
      targetId = 'island-02';
    } else if (q.includes('媒體') || q.includes('物聯網') || q.includes('大數據') || q.includes('imita') || q.includes('106')) {
      ans = '智慧媒體與創新科技應用學程（IMITA）位於方濟樓 106 室（分機 19281、19282），為中部唯一媒體相關全英語學士學程，涵蓋新媒體創作、AI 大數據、資訊視覺化與物聯網。';
      targetId = 'island-03';
    } else if (q.includes('方濟樓') || q.includes('電話') || q.includes('辦公室') || q.includes('信箱') || q.includes('地址')) {
      ans = '國際學院辦公室位於臺中市沙鹿區臺灣大道7段200號・方濟樓 107 室，電話 04-2632-8001 分機 19200–19205，官方信箱 pu20900@pu.edu.tw。';
      targetId = 'center';
    }

    answerBox.textContent = '';
    answerBox.appendChild(el('p', null, ans));
    const jump = el('button', 'qa-jump-btn', `查看出處：${getIslandName(targetId)}`);
    jump.onclick = () => {
      modal.hidden = true;
      sceneMod.flyToIsland(targetId);
      openIslandPanel(targetId);
    };
    answerBox.appendChild(jump);
  };

  document.getElementById('qa-submit')?.addEventListener('click', () => runQA(input.value));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') runQA(input.value); });
  modal.querySelectorAll('.qa-chip').forEach(chip => {
    chip.onclick = () => {
      input.value = chip.getAttribute('data-q') || '';
      runQA(input.value);
    };
  });
}

function getIslandName(id) {
  if (id === 'center') return contentData.centerIsland.name;
  const isl = contentData.islands.find(i => i.id === id);
  return isl ? isl.name : id;
}

// ─────────────────────────────────────────────────────────────────────────────
// 時鐘與三組底色主題（預設先呈現清爽明亮「晨光」，訪客可自由切「自動」）
// ─────────────────────────────────────────────────────────────────────────────
function setupClock() {
  const clockEl = document.getElementById('live-clock');
  const update = () => {
    if (!clockEl) return;
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const labels = { day: t('clockDay'), dusk: t('clockDusk'), night: t('clockNight') };
    const r = sceneMod.getResolvedTime?.() || 'day';
    clockEl.textContent = `${labels[r] || t('clockDay')} ${h}:${m}`;
  };
  setInterval(update, 1000);
  window.addEventListener('lang-changed', update);
  update();
}

function setupThemeAuto() {
  const themeButtons = document.querySelectorAll('[data-theme-btn]');
  themeButtons.forEach(btn => {
    btn.onclick = () => applyTheme(btn.getAttribute('data-theme-btn'));
  });
  const savedTheme = localStorage.getItem('puisle_theme') || 'dawn';
  applyTheme(savedTheme);
}

function applyTheme(themeName) {
  localStorage.setItem('puisle_theme', themeName);
  document.querySelectorAll('[data-theme-btn]').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-theme-btn') === themeName);
  });

  if (themeName === 'auto') {
    const hr = new Date().getHours();
    if (hr >= 6 && hr < 16) setResolvedTheme('dawn', 'day');
    else if (hr >= 16 && hr < 19) setResolvedTheme('mist', 'dusk');
    else setResolvedTheme('night', 'night');
  } else if (themeName === 'dawn') {
    setResolvedTheme('dawn', 'day');
  } else if (themeName === 'mist') {
    setResolvedTheme('mist', 'dusk');
  } else {
    setResolvedTheme('night', 'night');
  }
}

function setResolvedTheme(dataTheme, sceneTime) {
  document.documentElement.setAttribute('data-theme', dataTheme);
  sceneMod.setTimeOfDay(sceneTime);
  featuresMod.setTimeOfDay(sceneTime);
}

// ─────────────────────────────────────────────────────────────────────────────
// 背景鋼琴音樂（assets/audio/bgm.mp3，循環播放＋平滑淡入淡出）
// ─────────────────────────────────────────────────────────────────────────────
function fadeAudioTo(audio, targetVol, onDone) {
  if (musicFadeTimer) clearInterval(musicFadeTimer);
  const startVol = audio.volume;
  const steps = 15;
  let step = 0;
  musicFadeTimer = setInterval(() => {
    step++;
    const t = step / steps;
    audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
    if (step >= steps) {
      clearInterval(musicFadeTimer);
      musicFadeTimer = null;
      if (onDone) onDone();
    }
  }, 30);
}

function toggleBackgroundMusic(forceState) {
  const audio = document.getElementById('bgm-audio');
  const lbl = document.getElementById('music-status-label');
  const pill = document.getElementById('btn-music-pill');
  const pillLbl = document.getElementById('music-pill-label');
  if (!audio) return;

  const nextState = typeof forceState === 'boolean' ? forceState : !musicPlaying;
  if (nextState) {
    if (musicFadeTimer) { clearInterval(musicFadeTimer); musicFadeTimer = null; }
    // 略過音檔開頭約 2 秒靜音前奏，點擊當下立刻聽到鋼琴聲
    if (audio.currentTime < 1.9) {
      try { audio.currentTime = 1.9; } catch {}
    }
    audio.muted = false;
    audio.volume = 0.85;
    const onStarted = () => {
      musicPlaying = true;
      if (lbl) lbl.textContent = t('on');
      if (pill) { pill.classList.add('playing'); pill.setAttribute('aria-pressed', 'true'); }
      if (pillLbl) pillLbl.textContent = t('musicOn');
    };
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(onStarted).catch((err) => {
        console.warn('BGM 播放受阻:', err);
        musicPlaying = false;
        if (pillLbl) pillLbl.textContent = '請再點一次';
      });
    } else {
      onStarted();
    }
  } else {
    musicPlaying = false;
    if (lbl) lbl.textContent = t('off');
    if (pill) { pill.classList.remove('playing'); pill.setAttribute('aria-pressed', 'false'); }
    if (pillLbl) pillLbl.textContent = t('musicOff');
    fadeAudioTo(audio, 0, () => {
      if (!musicPlaying) audio.pause();
    });
  }
}

function setupBackgroundMusic() {
  document.getElementById('btn-toggle-music')?.addEventListener('click', () => toggleBackgroundMusic());
  document.getElementById('btn-music-pill')?.addEventListener('click', () => toggleBackgroundMusic());
}

// ─────────────────────────────────────────────────────────────────────────────
// 資料來源與 WebGL 文字備援
// ─────────────────────────────────────────────────────────────────────────────
function populateSourcesModal() {
  const list = document.getElementById('sources-list');
  if (!list || !contentData?.site?.dataSources) return;
  list.textContent = '';
  contentData.site.dataSources.forEach(s => {
    const li = el('li');
    const title = el('strong', null, s.note);
    const br = document.createElement('br');
    const a = el('a', null, s.url);
    a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    li.append(title, br, a, `（查詢日期：${s.date}）`);
    list.appendChild(li);
  });
}

function populateFallbackContent() {
  const wrap = document.getElementById('fallback-content');
  if (!wrap || !contentData) return;
  wrap.textContent = '';
  [contentData.centerIsland, ...contentData.islands].forEach(item => {
    const sec = el('section');
    sec.style.marginTop = '20px';
    sec.append(el('h3', null, item.name), el('p', null, item.desc || ''));
    const ul = el('ul');
    (item.points || []).forEach(p => ul.appendChild(el('li', null, p)));
    sec.appendChild(ul);
    wrap.appendChild(sec);
  });
}

function setupVisitCounterAndGuestbook() {
  const visitEp = (contentData?.site?.visitEndpoint || '').trim();
  if (visitEp && window.IslandVisits && typeof window.IslandVisits.mount === 'function') {
    window.IslandVisits.mount({ endpoint: visitEp });
  }
  if (window.IslandGuestbook && typeof window.IslandGuestbook.mount === 'function') {
    const gbCfg = contentData?.site?.guestbook || {};
    window.IslandGuestbook.mount({
      endpoint: (gbCfg.gasUrl || '').trim(),
      sheetId: (gbCfg.sheetId || '').trim(),
      sheetUrl: (gbCfg.sheetUrl || '').trim(),
      title: '海面漂流信',
      buttonLabel: '漂流信',
      islands: ['靜宜國際學院島', ...(contentData.islands || []).map(i => i.name)],
      button: true,
      onEntries: (entries) => {
        if (typeof sceneMod.updateDriftBottles === 'function') {
          sceneMod.updateDriftBottles(entries);
        }
      }
    });
  }
}

function showWebGLError(msg) {
  const c = document.getElementById('webgl-error-fallback');
  if (c) {
    c.hidden = false;
    if (msg) c.querySelector('p').textContent = msg;
  }
}

window.addEventListener('DOMContentLoaded', bootstrap);


// ─────────────────────────────────────────────────────────────────────────────
// 師資資訊館・各系公告與行政服務整合中心（參考靜宜觀光島設計＋全 6 語系支援）
// ─────────────────────────────────────────────────────────────────────────────
let activeHubTab = 'faculty';

function renderCampusHubModal() {
  const lang = getLang();
  const ui = getHubUI(lang);
  const titleEl = document.getElementById('hub-modal-title');
  const descEl = document.getElementById('hub-modal-desc');
  if (titleEl) titleEl.textContent = ui.modalTitle;
  if (descEl) descEl.textContent = ui.modalDesc;

  const tFac = document.getElementById('hub-tab-faculty');
  const tNews = document.getElementById('hub-tab-news');
  const tSrv = document.getElementById('hub-tab-service');
  if (tFac) tFac.textContent = ui.tabFaculty;
  if (tNews) tNews.textContent = ui.tabNews;
  if (tSrv) tSrv.textContent = ui.tabService;

  const list = document.getElementById('hub-units-list');
  if (!list) return;
  list.textContent = '';

  CAMPUS_UNITS.forEach(unit => {
    const items = unit[activeHubTab] || [];
    if (!items.length) return;
    const card = el('div', 'hub-unit-card');
    const head = el('div', 'hub-unit-head');
    head.append(
      el('strong', 'hub-unit-title', unit.unitName[lang] || unit.unitName.en || unit.unitName.zh),
      el('span', 'hub-unit-room', unit.room)
    );
    const grid = el('div', 'hub-links-grid');
    items.forEach(item => {
      const a = el('a', 'hub-link-pill', `${item.label[lang] || item.label.en || item.label.zh} ↗`);
      a.href = item.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      grid.appendChild(a);
    });
    card.append(head, grid);
    list.appendChild(card);
  });
}

function setupCampusHubModal() {
  const modal = document.getElementById('campus-hub-modal');
  const openBtn = document.getElementById('btn-open-hub');
  const closeBtn = document.getElementById('btn-close-hub');
  if (!modal) return;

  const openModal = (tab = 'faculty') => {
    activeHubTab = tab;
    modal.querySelectorAll('.hub-tab-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-hub-tab') === activeHubTab);
    });
    renderCampusHubModal();
    modal.hidden = false;
  };

  if (openBtn) openBtn.onclick = () => openModal('faculty');
  if (closeBtn) closeBtn.onclick = () => { modal.hidden = true; };
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });

  modal.querySelectorAll('.hub-tab-btn').forEach(btn => {
    btn.onclick = () => {
      activeHubTab = btn.getAttribute('data-hub-tab') || 'faculty';
      modal.querySelectorAll('.hub-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderCampusHubModal();
    };
  });

  window.addEventListener('lang-changed', () => {
    if (!modal.hidden) renderCampusHubModal();
  });
}
