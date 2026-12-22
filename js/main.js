/**
 * main.js — 靜宜國際學院島 主入口模組
 * 整合 3D 場景、生活感、RPG 探索、即時氣象、搜尋、分類清單、問答、音效與資料來源。
 */
import * as THREE from 'three';
import * as sceneMod from './scene.js';
import * as livingMod from './living.js';
import * as rpgMod from './rpg.js';
import * as featuresMod from './features.js';

let contentData = null;
let lastTime = performance.now();
let musicPlaying = false;
let musicFadeTimer = null;
let currentResidentChat = { info: null, lines: [], idx: 0 };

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
    rpgMod.markAnimalFound(type);
    showAnimalBubble(type);
  });

  setupRaycaster();
  setupToolbarEvents();
  setupVideoModal();
  setupRewardsModal();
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
  syncBagBadge();

  window.addEventListener('backpack-updated', syncBagBadge);

  // 開場運鏡（首次播放一次，其餘直接呈現清晰全景）
  const hasSeenIntro = localStorage.getItem('puisle_seen_intro');
  if (!hasSeenIntro && !prefersReduced) {
    sceneMod.startCinematicIntro(() => {
      localStorage.setItem('puisle_seen_intro', '1');
    });
  }

  requestAnimationFrame(gameLoop);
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
  panel.querySelector('.island-title').textContent = data.name;
  panel.querySelector('.island-subtitle').textContent = data.nameEn || '';
  panel.querySelector('.island-intro').textContent = data.intro || '';
  panel.querySelector('.island-desc').textContent = data.desc || '';
  document.getElementById('island-extra').textContent = `代表建築：${data.landmark || '方濟樓'}`;

  // 結構化基本資訊格
  const factsGrid = document.getElementById('island-facts');
  factsGrid.textContent = '';
  (data.facts || []).forEach(f => {
    const cell = el('div', 'fact-cell');
    cell.append(el('dt', null, f.label), el('dd', null, f.value));
    factsGrid.appendChild(cell);
  });

  // 學習重點
  const pointsList = panel.querySelector('.island-points');
  pointsList.textContent = '';
  (data.points || []).forEach(pt => pointsList.appendChild(el('li', null, pt)));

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
    challengeBtn.onclick = () => {
      panel.hidden = true;
      rpgMod.openChallenge(islandId);
    };
  }

  // 打開面板即記錄探索集章（方便新生／高中生逛完就能蓋章）
  rpgMod.markVisited(islandId);

  panel.hidden = false;
  panel.setAttribute('aria-hidden', 'false');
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
    ['weather-panel', 'palette-panel', 'island-list-modal', 'search-modal', 'rpg-passport-panel', 'rewards-modal', 'video-modal', 'bag-modal', 'sources-modal', 'guide-qa-modal', 'rpg-quiz-modal', 'rpg-cert-modal'].forEach(id => {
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
  const islandData = info.island === 'center'
    ? contentData.centerIsland
    : contentData.islands.find(i => i.id === info.island);
  const resObj = (islandData?.residents || []).find(r => r.name.includes(info.name))
    || islandData?.npc
    || { lines: ['歡迎來到靜宜國際學院島！'] };

  const lines = resObj.lines || ['歡迎來到靜宜國際學院島！'];
  currentResidentChat = { info, lines, idx: 0 };

  bubble.querySelector('.bubble-name').textContent = `${info.name}・${info.role}`;
  bubble.querySelector('.bubble-text').textContent = lines[0];

  const chatBtn = document.getElementById('bubble-chat-btn');
  if (chatBtn) {
    chatBtn.hidden = lines.length <= 1;
    chatBtn.onclick = () => {
      currentResidentChat.idx = (currentResidentChat.idx + 1) % currentResidentChat.lines.length;
      bubble.querySelector('.bubble-text').textContent = currentResidentChat.lines[currentResidentChat.idx];
    };
  }

  const tradeBtn = bubble.querySelector('.bubble-trade-btn');
  const tradeRule = contentData.trades.find(t => t.islandId === info.island);
  if (tradeRule && tradeBtn) {
    tradeBtn.hidden = false;
    tradeBtn.textContent = `交換 ${tradeRule.from} → ${tradeRule.to}`;
    tradeBtn.onclick = () => {
      const res = livingMod.executeTrade(tradeRule.from, tradeRule.to);
      bubble.querySelector('.bubble-text').textContent = res.success
        ? `交換完成，獲得 ${tradeRule.to}！已放入隨身背包。`
        : `目前背包裡沒有 ${tradeRule.from}，${tradeRule.hint}。`;
    };
  } else if (tradeBtn) {
    tradeBtn.hidden = true;
  }

  const challengeBtn = bubble.querySelector('.bubble-challenge-btn');
  if (challengeBtn) {
    challengeBtn.hidden = !rpgMod.isRPGMode();
    challengeBtn.onclick = () => {
      bubble.hidden = true;
      rpgMod.openChallenge(info.island);
    };
  }

  bubble.hidden = false;
}

function showAnimalBubble(type) {
  const bubble = document.getElementById('dialog-bubble');
  if (!bubble) return;
  const a = contentData.animals.find(an => an.id === type) || { name: '小動物', line: '你好！' };
  bubble.querySelector('.bubble-name').textContent = a.name;
  bubble.querySelector('.bubble-text').textContent = a.line;
  document.getElementById('bubble-chat-btn').hidden = true;
  bubble.querySelector('.bubble-trade-btn').hidden = true;
  bubble.querySelector('.bubble-challenge-btn').hidden = true;
  bubble.hidden = false;
}

function showTurtleBubble() {
  const bubble = document.getElementById('dialog-bubble');
  if (!bubble) return;
  bubble.querySelector('.bubble-name').textContent = '海龜接駁嚮導';
  bubble.querySelector('.bubble-text').textContent = `沿群島外海航行中，下一站預計靠岸：${featuresMod.getTurtleNextStop()}。`;
  document.getElementById('bubble-chat-btn').hidden = true;
  bubble.querySelector('.bubble-trade-btn').hidden = true;
  bubble.querySelector('.bubble-challenge-btn').hidden = true;
  bubble.hidden = false;
}

function showDriftBottleBubble(entry) {
  const bubble = document.getElementById('dialog-bubble');
  if (!bubble) return;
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
  const btn = document.getElementById('btn-lang-toggle');
  if (!btn) return;
  const dict = {
    zh: {
      siteTitle: '靜宜國際學院島',
      siteTagline: '臺中沙鹿・方濟樓・三學士二碩士與國際移動',
      qaBtn: '導覽問答',
      videosBtn: '影音',
      hsBtn: '高中專區',
      passportBtn: '護照',
      rewardsBtn: '獎勵'
    },
    en: {
      siteTitle: 'PU International College Isle',
      siteTagline: 'St. Francis Hall · 3 BA, 2 MA & Global Mobility',
      qaBtn: 'Guide QA',
      videosBtn: 'Videos',
      hsBtn: 'High School',
      passportBtn: 'Passport',
      rewardsBtn: 'Rewards'
    }
  };
  let lang = localStorage.getItem('puisle_lang') || 'zh';
  const apply = () => {
    const pack = dict[lang] || dict.zh;
    document.querySelectorAll('[data-i18n]').forEach(node => {
      const k = node.getAttribute('data-i18n');
      if (pack[k]) node.textContent = pack[k];
    });
    btn.textContent = lang === 'zh' ? 'EN' : '中文';
  };
  btn.onclick = () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    localStorage.setItem('puisle_lang', lang);
    apply();
  };
  apply();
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
    } else if (q.includes('管理') || q.includes('雙聯') || q.includes('2+2') || q.includes('3+1') || q.includes('ibap') || q.includes('108')) {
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
    const labels = { day: '白天', dusk: '黃昏', night: '夜晚' };
    const r = sceneMod.getResolvedTime?.() || 'day';
    clockEl.textContent = `${labels[r] || '白天'} ${h}:${m}`;
  };
  setInterval(update, 1000);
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
      if (lbl) lbl.textContent = '開';
      if (pill) { pill.classList.add('playing'); pill.setAttribute('aria-pressed', 'true'); }
      if (pillLbl) pillLbl.textContent = '播放中';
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
    if (lbl) lbl.textContent = '關';
    if (pill) { pill.classList.remove('playing'); pill.setAttribute('aria-pressed', 'false'); }
    if (pillLbl) pillLbl.textContent = '音樂';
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
  if (window.IslandVisits && typeof window.IslandVisits.mount === 'function') {
    window.IslandVisits.mount({ endpoint: '/api/visits' });
  }
  if (window.IslandGuestbook && typeof window.IslandGuestbook.mount === 'function') {
    const gbCfg = contentData?.site?.guestbook || {};
    window.IslandGuestbook.mount({
      endpoint: (gbCfg.gasUrl || '').trim(),
      sheetId: (gbCfg.sheetId || '').trim(),
      sheetUrl: (gbCfg.sheetUrl || '').trim(),
      title: '海面漂流信（Google 試算表永久紀錄）',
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
