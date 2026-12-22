/**
 * features.js — 探索升級與即時看板模組
 * 自動導覽、地面漫遊、6種畫風切換、天氣看板、流星雨許願、24色配色面板、海龜接駁
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

let scene, camera, renderer;
let contentData = null;
let sceneAPI = null;

let isReducedMotion = false;
let currentStyle = 'style-original';

// 1. 自動導覽
let tourActive = false;
let tourIndex = 0;
let tourTimer = 0;
let tourPaused = false;
const tourStops = ['center', 'island-01', 'island-02', 'island-03', 'island-04', 'island-05', 'island-06', 'island-07', 'island-08', 'island-09', 'island-10', 'weather'];

// 2. 地面漫遊 (第一人稱)
let walkModeActive = false;
let walkPosition = new THREE.Vector3(0, 1.7, 3);
let walkYaw = 0;
let walkPitch = 0;
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
let origCameraPos = new THREE.Vector3();
let origCameraTarget = new THREE.Vector3();

// 3. 天氣看板
let weatherCanvas, weatherTexture, weatherMesh;
let lastWeatherFetch = 0;
let weatherCache = {};
let currentCity = '臺中市';

// 4. 流星雨
let meteorCanvas, meteorCtx;
const meteors = [];
let meteorShowerTimer = 0;
let isNightTime = false;

// 5. 海龜接駁
let turtleGroup = null;
let turtleAngle = 0;
let turtleSpeed = 0.12;
let turtlePassengers = [];
let turtleNextStop = '寰宇管理學士學位學島';

export function init(pScene, pCamera, pRenderer, pContentData, pSceneAPI) {
  scene = pScene;
  camera = pCamera;
  renderer = pRenderer;
  contentData = pContentData;
  sceneAPI = pSceneAPI;

  setupWeatherBoard();
  setupMeteorShower();
  setupSeaTurtle();
  setupControlsUI();
  setupPaletteDeck();

  // 讀取存檔畫風
  const savedStyle = localStorage.getItem('puisle_style');
  if (savedStyle) applyStyle(savedStyle);
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. 自動導覽
// ─────────────────────────────────────────────────────────────────────────────
export function startTour() {
  if (walkModeActive) exitWalkMode();
  tourActive = true;
  tourIndex = 0;
  tourPaused = false;
  tourTimer = 0;
  showTourCard();
  flyToTourStop();
}

export function stopTour() {
  tourActive = false;
  hideTourCard();
  if (sceneAPI && sceneAPI.returnToOverview) {
    sceneAPI.returnToOverview();
  }
}

function flyToTourStop() {
  const islandId = tourStops[tourIndex];
  if (sceneAPI && sceneAPI.flyToIsland) {
    sceneAPI.flyToIsland(islandId);
  }
  updateTourCard();
}

function showTourCard() {
  let card = document.getElementById('tour-card');
  if (card) card.hidden = false;
}

function hideTourCard() {
  let card = document.getElementById('tour-card');
  if (card) card.hidden = true;
}

function updateTourCard() {
  const card = document.getElementById('tour-card');
  if (!card) return;

  const islandId = tourStops[tourIndex];
  let name = '靜宜國際學院島';
  let intro = '歡迎來到靜宜大學國際學院中央廣場。';

  if (islandId === 'weather') {
    name = '天氣看板小島';
    intro = '顯示全臺灣 22 縣市即時氣象與 5 日預報，免金鑰開放資料。';
  } else if (islandId !== 'center') {
    const isl = contentData.islands.find(i => i.id === islandId);
    if (isl) {
      name = isl.name;
      intro = isl.intro || isl.points[0];
    }
  }

  const progressEl = card.querySelector('.tour-progress');
  if (progressEl) progressEl.textContent = `第 ${tourIndex + 1} 站 / 共 ${tourStops.length} 站`;
  const barEl = card.querySelector('#tour-bar-fill');
  if (barEl) barEl.style.width = `${((tourIndex + 1) / tourStops.length) * 100}%`;
  card.querySelector('.tour-name').textContent = name;
  card.querySelector('.tour-intro').textContent = intro;
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. 地面漫遊 (第一人稱)
// ─────────────────────────────────────────────────────────────────────────────
export function enterWalkMode() {
  if (tourActive) stopTour();
  walkModeActive = true;
  origCameraPos.copy(camera.position);
  walkPosition.set(0, 3.1, 3.8);
  walkYaw = 0;
  walkPitch = -0.05;

  const hud = document.getElementById('walk-hud');
  if (hud) hud.hidden = false;
  const dpad = document.getElementById('walk-dpad');
  if (dpad) dpad.hidden = false;

  const tip = document.getElementById('walk-tip');
  if (tip) {
    tip.hidden = false;
    setTimeout(() => { tip.hidden = true; }, 3500);
  }
}

export function exitWalkMode() {
  walkModeActive = false;
  const hud = document.getElementById('walk-hud');
  if (hud) hud.hidden = true;
  const dpad = document.getElementById('walk-dpad');
  if (dpad) dpad.hidden = true;
  camera.position.copy(origCameraPos);
  if (sceneAPI && sceneAPI.returnToOverview) {
    sceneAPI.returnToOverview();
  }
}

function handleWalkMovement(dt) {
  if (!walkModeActive) return;

  const speed = 6.0;
  const moveDir = new THREE.Vector3();

  if (moveForward) moveDir.z -= 1;
  if (moveBackward) moveDir.z += 1;
  if (moveLeft) moveDir.x -= 1;
  if (moveRight) moveDir.x += 1;

  if (moveDir.lengthSq() > 0) {
    moveDir.normalize();
    // 依視線方向旋轉移動向量
    moveDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), walkYaw);
    
    // 檢查邊界碰撞 (不能走入外海或深淵)
    const nextPos = walkPosition.clone().addScaledVector(moveDir, speed * dt);
    // 簡易限制在以島嶼為中心的範圍內
    if (nextPos.length() < 30) {
      walkPosition.copy(nextPos);
    }
  }

  camera.position.copy(walkPosition);
  
  // 計算鏡頭注視方向
  const lookDir = new THREE.Vector3(
    Math.sin(walkYaw) * Math.cos(walkPitch),
    Math.sin(walkPitch),
    -Math.cos(walkYaw) * Math.cos(walkPitch)
  );
  camera.lookAt(walkPosition.clone().add(lookDir));
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. 訪客切換畫風 (6 種原創程式材質切換)
// ─────────────────────────────────────────────────────────────────────────────
export function applyStyle(styleId) {
  currentStyle = styleId;
  localStorage.setItem('puisle_style', styleId);

  scene.traverse(obj => {
    if (obj.isMesh && obj.material) {
      if (styleId === 'style-clay') {
        // 微縮黏土風格：高粗糙度、低金屬、奶油調和
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => { m.roughness = 1.0; m.metalness = 0.0; });
        } else {
          obj.material.roughness = 1.0;
          obj.material.metalness = 0.0;
        }
      } else if (styleId === 'style-white') {
        // 白模建築風格：純白微灰模型
        if (!obj.userData.origMat) obj.userData.origMat = obj.material;
        obj.material = new THREE.MeshLambertMaterial({ color: 0xf5f3eb });
      } else if (styleId === 'style-blueprint') {
        // 藍圖線稿風格：深藍色底
        if (!obj.userData.origMat) obj.userData.origMat = obj.material;
        obj.material = new THREE.MeshBasicMaterial({ color: 0x0f2b48 });
      } else if (styleId === 'style-pixel') {
        // 方塊像素
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => { m.flatShading = true; m.needsUpdate = true; });
        } else {
          obj.material.flatShading = true;
          obj.material.needsUpdate = true;
        }
      } else {
        // 原始風格復原
        if (obj.userData.origMat) {
          obj.material = obj.userData.origMat;
        }
      }
    }
  });

  const labelEl = document.getElementById('style-current-label');
  const shortNames = {
    'style-original': '手繪',
    'style-clay': '黏土',
    'style-pixel': '像素',
    'style-white': '白模',
    'style-blueprint': '藍圖',
    'style-watercolor': '水彩'
  };
  if (labelEl) labelEl.textContent = shortNames[styleId] || '手繪';
  document.querySelectorAll('.style-item-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-style') === styleId);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. 天氣看板小島
// ─────────────────────────────────────────────────────────────────────────────
function setupWeatherBoard() {
  weatherCanvas = document.createElement('canvas');
  weatherCanvas.width = 512;
  weatherCanvas.height = 384;
  weatherTexture = new THREE.CanvasTexture(weatherCanvas);

  const boardGroup = new THREE.Group();
  boardGroup.position.set(-30.0, 1.88, 15.9);
  boardGroup.rotation.y = 0.35;

  // 木造支架
  const postMat = new THREE.MeshStandardMaterial({ color: 0x6b4c32, roughness: 0.9 });
  for (const px of [-1.45, 1.45]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), postMat);
    post.position.set(px, 1.1, 0);
    post.castShadow = true;
    boardGroup.add(post);
  }
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.85, 2.85, 0.14), postMat);
  frame.position.set(0, 2.35, -0.02);
  frame.castShadow = true;
  boardGroup.add(frame);

  const boardGeo = new THREE.PlaneGeometry(3.6, 2.65);
  const boardMat = new THREE.MeshBasicMaterial({
    map: weatherTexture,
    side: THREE.DoubleSide
  });

  weatherMesh = new THREE.Mesh(boardGeo, boardMat);
  weatherMesh.position.set(0, 2.35, 0.06);
  weatherMesh.userData.isWeatherBoard = true;
  boardGroup.add(weatherMesh);
  boardGroup.userData.isWeatherBoard = true;
  scene.add(boardGroup);

  drawWeatherLoading();
  fetchWeatherData(currentCity);
}

function drawWeatherLoading() {
  const ctx = weatherCanvas.getContext('2d');
  ctx.fillStyle = '#1d323e';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = '#92b4bd';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.fillStyle = '#f4efe6';
  ctx.font = 'bold 28px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('靜宜氣象看板', 256, 86);

  ctx.font = '20px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#c4dae0';
  ctx.fillText('載入即時氣象資料中…', 256, 195);
  ctx.font = '14px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#8aa8b3';
  ctx.fillText('資料來源：Open-Meteo (CC BY 4.0)', 256, 338);
  weatherTexture.needsUpdate = true;
}

export async function fetchWeatherData(cityName) {
  currentCity = cityName;
  const now = Date.now();
  if (weatherCache[cityName] && (now - weatherCache[cityName].time < 600000)) {
    renderWeatherOnCanvas(weatherCache[cityName].data);
    updateWeatherPanelUI(weatherCache[cityName].data);
    return;
  }

  const cityInfo = contentData?.weather?.cities?.find(c => c.name === cityName) || { lat: 24.1477, lon: 120.6736 };
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${cityInfo.lat}&longitude=${cityInfo.lon}&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTaipei&forecast_days=5`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('連線失敗');
    const data = await res.json();
    weatherCache[cityName] = { time: now, data };
    renderWeatherOnCanvas(data);
    updateWeatherPanelUI(data);
  } catch (err) {
    drawWeatherError();
  }
}

function getWeatherDesc(code) {
  const map = {
    0: '晴朗 ☀️', 1: '晴時多雲 🌤️', 2: '多雲 ⛅', 3: '陰天 ☁️',
    45: '起霧 🌫️', 48: '霧霜 🌫️', 51: '毛毛雨 🌦️', 53: '微雨 🌦️', 55: '毛雨 🌧️',
    61: '小雨 🌧️', 63: '陣雨 🌧️', 65: '大豪雨 🌧️', 71: '飄雪 ❄️', 73: '降雪 ❄️',
    75: '大暴雪 ❄️', 80: '局部陣雨 🌦️', 81: '雷陣雨 ⛈️', 95: '雷雨 ⛈️'
  };
  return map[code] || '晴 🌤️';
}

function renderWeatherOnCanvas(data) {
  const ctx = weatherCanvas.getContext('2d');
  ctx.fillStyle = '#19303c';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = '#73a9b8';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.fillStyle = '#d4eaef';
  ctx.font = '600 24px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${currentCity} ・ 即時氣象`, 256, 62);

  const cur = data.current;
  const desc = getWeatherDesc(cur.weather_code).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 68px "Inter", sans-serif';
  ctx.fillText(`${Math.round(cur.temperature_2m)}°C`, 256, 148);

  ctx.font = '600 22px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#9fd3e0';
  ctx.fillText(desc || '晴朗', 256, 192);

  ctx.font = '17px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#e6eff2';
  ctx.fillText(`體感 ${Math.round(cur.apparent_temperature)}°C ｜ 濕度 ${cur.relative_humidity_2m}% ｜ 風速 ${cur.wind_speed_10m} km/h`, 256, 246);

  ctx.font = '14px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#a8c2cc';
  const nowStr = new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' });
  ctx.fillText(`點擊查看五日預報 ・ 更新 ${nowStr}`, 256, 298);

  ctx.font = '12px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#7d9aa6';
  ctx.fillText('資料來源：Open-Meteo (CC BY 4.0)', 256, 344);

  weatherTexture.needsUpdate = true;
}

function drawWeatherError() {
  const ctx = weatherCanvas.getContext('2d');
  ctx.fillStyle = '#2d2324';
  ctx.fillRect(0, 0, 512, 384);
  ctx.fillStyle = '#f2b8b5';
  ctx.font = '600 24px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('暫時連不上氣象資料', 256, 180);
  ctx.font = '15px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#b8aaaa';
  ctx.fillText('稍後自動再試 ｜ 資料來源：Open-Meteo', 256, 222);
  weatherTexture.needsUpdate = true;
}

function updateWeatherPanelUI(data) {
  const panel = document.getElementById('weather-panel');
  if (!panel) return;

  const summary = document.getElementById('weather-current-summary');
  if (summary && data.current) {
    const c = data.current;
    const desc = getWeatherDesc(c.weather_code).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
    summary.textContent = `${currentCity} 目前：${Math.round(c.temperature_2m)}°C（${desc}）、體感 ${Math.round(c.apparent_temperature)}°C、濕度 ${c.relative_humidity_2m}%、風速 ${c.wind_speed_10m} km/h`;
  }

  const cardsContainer = panel.querySelector('.weather-forecast-cards');
  if (!cardsContainer) return;
  cardsContainer.textContent = '';

  const daily = data.daily;
  for (let i = 0; i < daily.time.length; i++) {
    const desc = getWeatherDesc(daily.weather_code[i]).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
    const card = document.createElement('div');
    card.className = 'forecast-card';
    const dEl = document.createElement('div'); dEl.className = 'forecast-date'; dEl.textContent = daily.time[i].slice(5);
    const sEl = document.createElement('div'); sEl.className = 'forecast-desc'; sEl.textContent = desc || '晴朗';
    const tEl = document.createElement('div'); tEl.className = 'forecast-temp'; tEl.textContent = `${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°`;
    const rEl = document.createElement('div'); rEl.className = 'forecast-rain'; rEl.textContent = `降雨 ${daily.precipitation_probability_max[i] || 0}%`;
    card.append(dEl, sEl, tEl, rEl);
    cardsContainer.appendChild(card);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. 流星雨
// ─────────────────────────────────────────────────────────────────────────────
function setupMeteorShower() {
  meteorCanvas = document.createElement('canvas');
  meteorCanvas.id = 'meteor-canvas';
  meteorCanvas.style.position = 'fixed';
  meteorCanvas.style.top = '0';
  meteorCanvas.style.left = '0';
  meteorCanvas.style.width = '100vw';
  meteorCanvas.style.height = '100vh';
  meteorCanvas.style.pointerEvents = 'none';
  meteorCanvas.style.zIndex = '15';
  document.body.appendChild(meteorCanvas);

  meteorCtx = meteorCanvas.getContext('2d');

  window.addEventListener('resize', () => {
    meteorCanvas.width = window.innerWidth;
    meteorCanvas.height = window.innerHeight;
  });
  meteorCanvas.width = window.innerWidth;
  meteorCanvas.height = window.innerHeight;
}

export function triggerMeteorShower() {
  // 如果是白天，切換為夜晚
  if (sceneAPI && sceneAPI.setTimeOfDay) {
    sceneAPI.setTimeOfDay('night');
  }
  isNightTime = true;

  // 召喚 12~16 顆流星
  const count = 12 + Math.floor(Math.random() * 5);
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      meteors.push(createMeteor());
    }, i * 300);
  }

  showToast('🌠 流星雨來了！許個願吧～');
}

function createMeteor() {
  const w = meteorCanvas.width;
  return {
    x: Math.random() * w * 0.8 + w * 0.2,
    y: Math.random() * -100,
    len: 120 + Math.random() * 150,
    speed: 12 + Math.random() * 10,
    alpha: 1.0
  };
}

function updateMeteors(dt) {
  if (isReducedMotion || walkModeActive) return;

  meteorCtx.clearRect(0, 0, meteorCanvas.width, meteorCanvas.height);

  // 夜晚隨機流星
  if (isNightTime) {
    meteorShowerTimer += dt;
    if (meteorShowerTimer > 15) {
      meteorShowerTimer = 0;
      meteors.push(createMeteor());
    }
  }

  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.x -= m.speed;
    m.y += m.speed * 0.7;
    m.alpha -= dt * 0.8;

    if (m.alpha <= 0 || m.x < -200 || m.y > meteorCanvas.height + 200) {
      meteors.splice(i, 1);
      continue;
    }

    const grad = meteorCtx.createLinearGradient(m.x, m.y, m.x + m.len * 0.8, m.y - m.len * 0.5);
    grad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha})`);
    grad.addColorStop(0.3, `rgba(255, 230, 150, ${m.alpha * 0.8})`);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    meteorCtx.strokeStyle = grad;
    meteorCtx.lineWidth = 2.5;
    meteorCtx.beginPath();
    meteorCtx.moveTo(m.x, m.y);
    meteorCtx.lineTo(m.x + m.len * 0.8, m.y - m.len * 0.5);
    meteorCtx.stroke();
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. 海龜接駁嚮導
// ─────────────────────────────────────────────────────────────────────────────
function setupSeaTurtle() {
  turtleGroup = new THREE.Group();

  const greenMat = new THREE.MeshLambertMaterial({ color: 0x2e6b38 });
  const bellyMat = new THREE.MeshLambertMaterial({ color: 0x85c078 });

  // 龜殼 (扁橢圓球)
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), greenMat);
  shell.scale.set(1.1, 0.45, 1.4);
  shell.position.y = 0.3;
  turtleGroup.add(shell);

  // 龜頭
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 6), greenMat);
  head.position.set(0, 0.35, 1.6);
  turtleGroup.add(head);

  // 四肢
  const flipperGeo = new THREE.CylinderGeometry(0.1, 0.35, 0.8, 5);
  const flipperFL = new THREE.Mesh(flipperGeo, greenMat);
  flipperFL.rotation.z = Math.PI / 3;
  flipperFL.position.set(-1.1, 0.2, 0.8);
  const flipperFR = new THREE.Mesh(flipperGeo, greenMat);
  flipperFR.rotation.z = -Math.PI / 3;
  flipperFR.position.set(1.1, 0.2, 0.8);
  turtleGroup.add(flipperFL, flipperFR);

  // 背上的小人物
  const passenger = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 6), new THREE.MeshLambertMaterial({ color: 0xf39c12 }));
  passenger.position.set(0, 0.8, 0);
  turtleGroup.add(passenger);

  turtleGroup.userData.isTurtle = true;
  turtleGroup.position.set(24, 0, 0);
  scene.add(turtleGroup);
}

function updateSeaTurtle(dt) {
  if (!turtleGroup || isReducedMotion) return;

  turtleAngle += dt * turtleSpeed * 0.45;
  const radius = 38.5;
  turtleGroup.position.x = Math.cos(turtleAngle) * radius;
  turtleGroup.position.z = Math.sin(turtleAngle) * radius;
  turtleGroup.position.y = Math.sin(Date.now() * 0.003) * 0.15;
  turtleGroup.rotation.y = -turtleAngle + Math.PI / 2;

  // 判斷下一站
  const stops = ['寰宇管理學島', '智慧媒體科技島', '高中生解惑島', '科技支持島', '專業訓練島', '社會服務島', '國際交流島', '寰宇外語教育島', '寰宇管理碩士島', '教育科技碩士島'];
  const normAng = ((turtleAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  turtleNextStop = stops[Math.floor((normAng / (Math.PI * 2)) * stops.length) % stops.length];
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. 訪客配色面板 (24 組配色)
// ─────────────────────────────────────────────────────────────────────────────
function setupPaletteDeck() {
  const lightGrid = document.getElementById('palette-grid-light');
  const darkGrid = document.getElementById('palette-grid-dark');
  const panel = document.getElementById('palette-panel');
  if (!panel || !contentData.palette) return;

  const renderSwatch = (p, targetGrid) => {
    if (!targetGrid) return;
    const item = document.createElement('button');
    item.className = 'palette-item-btn';
    item.setAttribute('aria-label', p.name);
    const sw = document.createElement('div');
    sw.className = 'palette-swatch';
    sw.style.background = p.bg;
    sw.style.borderColor = p.ui;
    const s1 = document.createElement('span'); s1.style.background = p.sea;
    const s2 = document.createElement('span'); s2.style.background = p.ui;
    sw.append(s1, s2);
    const lbl = document.createElement('span');
    lbl.className = 'palette-title';
    lbl.textContent = p.name;
    item.append(sw, lbl);

    item.onclick = () => {
      document.documentElement.style.setProperty('--bg', p.bg);
      document.documentElement.style.setProperty('--sea-color', p.sea);
      document.documentElement.style.setProperty('--primary', p.ui);
      localStorage.setItem('puisle_palette', JSON.stringify(p));
      showToast(`已切換配色：${p.name}`);
    };
    targetGrid.appendChild(item);
  };

  if (lightGrid) lightGrid.textContent = '';
  if (darkGrid) darkGrid.textContent = '';

  contentData.palette.forEach((p, idx) => {
    renderSwatch(p, idx < 12 ? lightGrid : darkGrid);
  });

  const resetBtn = panel.querySelector('#btn-reset-palette');
  if (resetBtn) {
    resetBtn.onclick = () => {
      document.documentElement.style.removeProperty('--bg');
      document.documentElement.style.removeProperty('--sea-color');
      document.documentElement.style.removeProperty('--primary');
      localStorage.removeItem('puisle_palette');
      showToast('已恢復預設配色');
    };
  }

  const saved = localStorage.getItem('puisle_palette');
  if (saved) {
    try {
      const p = JSON.parse(saved);
      document.documentElement.style.setProperty('--bg', p.bg);
      document.documentElement.style.setProperty('--sea-color', p.sea);
      document.documentElement.style.setProperty('--primary', p.ui);
    } catch (e) {}
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// UI 控制綁定
// ─────────────────────────────────────────────────────────────────────────────
function setupControlsUI() {
  // 導覽按鈕
  const tourBtn = document.getElementById('btn-tour');
  if (tourBtn) {
    tourBtn.onclick = () => {
      if (tourActive) stopTour();
      else startTour();
    };
  }

  // 導覽卡按鈕
  const card = document.getElementById('tour-card');
  if (card) {
    card.querySelector('#tour-prev').onclick = () => {
      tourIndex = (tourIndex - 1 + tourStops.length) % tourStops.length;
      flyToTourStop();
    };
    card.querySelector('#tour-next').onclick = () => {
      tourIndex = (tourIndex + 1) % tourStops.length;
      flyToTourStop();
    };
    card.querySelector('#tour-pause').onclick = () => {
      tourPaused = !tourPaused;
      card.querySelector('#tour-pause').textContent = tourPaused ? '繼續' : '暫停';
    };
    card.querySelector('#tour-end').onclick = stopTour;
  }

  // 手機漫遊方向鍵
  document.querySelectorAll('#walk-dpad .dpad-btn').forEach(btn => {
    const dir = btn.getAttribute('data-dir');
    const setDir = (on) => {
      if (dir === 'forward') moveForward = on;
      if (dir === 'backward') moveBackward = on;
      if (dir === 'left') moveLeft = on;
      if (dir === 'right') moveRight = on;
    };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); setDir(true); });
    btn.addEventListener('pointerup', () => setDir(false));
    btn.addEventListener('pointerleave', () => setDir(false));
    btn.addEventListener('pointercancel', () => setDir(false));
  });

  // 畫風關閉按鈕
  const closeStyle = document.getElementById('btn-close-style');
  const styleMenuEl = document.getElementById('style-menu');
  if (closeStyle && styleMenuEl) {
    closeStyle.onclick = () => { styleMenuEl.hidden = true; };
  }

  // 漫遊按鈕
  const walkBtn = document.getElementById('btn-walk');
  if (walkBtn) {
    walkBtn.onclick = () => {
      if (walkModeActive) exitWalkMode();
      else enterWalkMode();
    };
  }
  const walkExitBtn = document.getElementById('btn-exit-walk');
  if (walkExitBtn) walkExitBtn.onclick = exitWalkMode;

  // 畫風按鈕
  const styleBtn = document.getElementById('btn-style');
  const styleMenu = document.getElementById('style-menu');
  if (styleBtn && styleMenu) {
    styleBtn.onclick = () => {
      styleMenu.hidden = !styleMenu.hidden;
    };
    styleMenu.querySelectorAll('[data-style]').forEach(item => {
      item.onclick = () => {
        applyStyle(item.getAttribute('data-style'));
        styleMenu.hidden = true;
      };
    });
  }

  // 許願按鈕
  const wishBtn = document.getElementById('btn-wish');
  if (wishBtn) {
    wishBtn.onclick = triggerMeteorShower;
  }

  // 漫遊鍵盤事件
  window.addEventListener('keydown', e => {
    if (!walkModeActive) return;
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') moveForward = true;
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') moveBackward = true;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') moveLeft = true;
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') moveRight = true;
    if (e.key === 'Escape') exitWalkMode();
  });

  window.addEventListener('keyup', e => {
    if (!walkModeActive) return;
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') moveForward = false;
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') moveBackward = false;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') moveLeft = false;
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') moveRight = false;
  });

  // 漫遊滑鼠拖曳視角
  let isDragging = false;
  let lastX = 0, lastY = 0;
  window.addEventListener('mousedown', e => {
    if (walkModeActive && e.target.tagName !== 'BUTTON') {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  window.addEventListener('mousemove', e => {
    if (walkModeActive && isDragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      walkYaw -= dx * 0.003;
      walkPitch -= dy * 0.003;
      walkPitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, walkPitch));
    }
  });

  window.addEventListener('mouseup', () => { isDragging = false; });
}

export function tick(dt) {
  handleWalkMovement(dt);
  updateMeteors(dt);
  updateSeaTurtle(dt);

  // 自動導覽計時
  if (tourActive && !tourPaused) {
    tourTimer += dt;
    const stayDuration = isReducedMotion ? 8 : 5;
    if (tourTimer >= stayDuration) {
      tourTimer = 0;
      tourIndex = (tourIndex + 1) % tourStops.length;
      flyToTourStop();
    }
  }
}

export function setTimeOfDay(mode) {
  isNightTime = mode === 'night';
}

export function setReducedMotion(v) { isReducedMotion = !!v; }
export function isTourActive() { return tourActive; }
export function isWalkMode() { return walkModeActive; }
export function getTurtleNextStop() { return turtleNextStop; }

function showToast(msg) {
  let toast = document.getElementById('feature-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'feature-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = 'show';
  setTimeout(() => { toast.className = ''; }, 2800);
}
