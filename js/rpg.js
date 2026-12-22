/**
 * rpg.js — RPG 冒險模式模組
 * 冒險者、NPC 挑戰、計分、島章護照、中央島最終試煉、證書、接關碼
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

let scene, camera;
let contentData = null;
let onIslandSelectCallback = null;
let isReducedMotion = false;

// 冒險者資料
let currentAdventurer = null;
let playerMesh = null;
let isWalking = false;
let walkPath = [];
let walkPathIndex = 0;
let walkSpeed = 5.0;

const STORAGE_PREFIX = 'puisle_save_';
const LAST_PLAYER_KEY = 'puisle_last_player';

// 初始化
export function init(pScene, pCamera, pContentData, pOnIslandSelect) {
  scene = pScene;
  camera = pCamera;
  contentData = pContentData;
  onIslandSelectCallback = pOnIslandSelect;

  loadSavedPlayer();
  createPlayerMesh();
  setupUI();
}

// 建立 3D 冒險者模型
function createPlayerMesh() {
  if (playerMesh && scene) scene.remove(playerMesh);

  const group = new THREE.Group();
  const style = currentAdventurer ? currentAdventurer.style : 'explorer';
  
  // 造型顏色 (探險家:綠, 學者:藍, 創作者:橘)
  const clothColor = style === 'scholar' ? 0x2980b9 : (style === 'creator' ? 0xe67e22 : 0x27ae60);
  const hatColor = style === 'scholar' ? 0x34495e : (style === 'creator' ? 0xd35400 : 0xf39c12);

  const skinMat = new THREE.MeshLambertMaterial({ color: 0xffd1b3 });
  const clothMat = new THREE.MeshLambertMaterial({ color: clothColor });
  const hatMat = new THREE.MeshLambertMaterial({ color: hatColor });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x222222 });

  // 身體稍微比NPC大一些，突顯主角地位
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), skinMat);
  head.position.y = 0.95;
  head.castShadow = true;
  group.add(head);

  // 帽子
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.16, 8), hatMat);
  hat.position.y = 1.12;
  group.add(hat);

  // 身體
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.45, 8), clothMat);
  body.position.y = 0.55;
  body.castShadow = true;
  group.add(body);

  // 手臂
  const armGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.32, 6);
  const leftArm = new THREE.Mesh(armGeo, clothMat);
  leftArm.position.set(-0.26, 0.55, 0);
  const rightArm = new THREE.Mesh(armGeo, clothMat);
  rightArm.position.set(0.26, 0.55, 0);
  group.add(leftArm, rightArm);

  // 雙腿
  const legGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.36, 6);
  const leftLeg = new THREE.Mesh(legGeo, darkMat);
  leftLeg.position.set(-0.1, 0.2, 0);
  const rightLeg = new THREE.Mesh(legGeo, darkMat);
  rightLeg.position.set(0.1, 0.2, 0);
  group.add(leftLeg, rightLeg);

  // 腳底光環提示
  const ringGeo = new THREE.RingGeometry(0.35, 0.45, 16);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffea00, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.05;
  group.add(ring);

  group.position.set(0, 1.88, 2.5); // 預設在中央島雪地表面
  group.visible = !!currentAdventurer;

  group.userData = { leftLeg, rightLeg, leftArm, rightArm, ring, walkCycle: 0 };
  playerMesh = group;
  scene.add(playerMesh);
}

// 載入存檔
function loadSavedPlayer() {
  try {
    const lastName = localStorage.getItem(LAST_PLAYER_KEY);
    if (lastName) {
      const raw = localStorage.getItem(STORAGE_PREFIX + lastName);
      if (raw) {
        currentAdventurer = JSON.parse(raw);
        return;
      }
    }
  } catch (e) {}
  currentAdventurer = null;
}

// 儲存進度
function saveProgress() {
  if (!currentAdventurer || !currentAdventurer.name) return;
  try {
    localStorage.setItem(STORAGE_PREFIX + currentAdventurer.name, JSON.stringify(currentAdventurer));
    localStorage.setItem(LAST_PLAYER_KEY, currentAdventurer.name);
  } catch (e) {}
  updatePassportUI();
}

// 計算總 EXP 與等級
export function calculateExp() {
  if (!currentAdventurer) return 0;
  const rules = contentData?.rpgRules || { firstVisit: 5, firstCorrect: 10, repeatCorrect: 2, firstClear: 10 };
  let exp = 0;

  // 登島 EXP
  if (currentAdventurer.visitedIslands) {
    exp += currentAdventurer.visitedIslands.length * rules.firstVisit;
  }
  // 答題 EXP
  if (currentAdventurer.answeredQuestions) {
    for (const qId in currentAdventurer.answeredQuestions) {
      const times = currentAdventurer.answeredQuestions[qId];
      if (times > 0) {
        exp += rules.firstCorrect + (times - 1) * rules.repeatCorrect;
      }
    }
  }
  // 過關島章 EXP
  if (currentAdventurer.stamps) {
    exp += currentAdventurer.stamps.length * rules.firstClear;
  }

  return exp;
}

export function getLevel(exp) {
  const levels = contentData?.rpgRules?.levels || [0, 30, 80, 150, 250];
  let lv = 1;
  for (let i = levels.length - 1; i >= 0; i--) {
    if (exp >= levels[i]) {
      lv = i + 1;
      break;
    }
  }
  if (exp > levels[levels.length - 1]) {
    lv = levels.length + Math.floor((exp - levels[levels.length - 1]) / 120);
  }
  return lv;
}

// 移動角色到指定島 (沿著橋梁路徑)
export function movePlayerTo(islandId) {
  if (!playerMesh || !currentAdventurer) return;

  const islandCoords = {
    'center': new THREE.Vector3(0, 1.88, 2.2),
    'island-01': new THREE.Vector3(15.5, 1.88, -10),
    'island-02': new THREE.Vector3(-14.8, 1.88, -8.5),
    'island-03': new THREE.Vector3(13.5, 1.88, 11.5),
    'weather': new THREE.Vector3(-14.5, 1.88, 11.0)
  };

  const target = islandCoords[islandId] || islandCoords['center'];

  if (isReducedMotion) {
    playerMesh.position.copy(target);
    markVisited(islandId);
    return;
  }

  // 規劃路徑 (如果是跨島，先經過中央島再到目標島)
  walkPath = [];
  const currentPos = playerMesh.position.clone();
  
  if (islandId !== 'center') {
    walkPath.push(new THREE.Vector3(0, 1.88, 0.8)); // 中繼站中央島
  }
  walkPath.push(target);
  walkPathIndex = 0;
  isWalking = true;

  markVisited(islandId);
}

// 標記登島
export function markVisited(islandId) {
  if (!currentAdventurer) return;
  if (!currentAdventurer.visitedIslands) currentAdventurer.visitedIslands = [];
  if (!currentAdventurer.visitedIslands.includes(islandId)) {
    currentAdventurer.visitedIslands.push(islandId);
    saveProgress();
    checkLevelUp();
    showToast(`🌟 首次登上【${getIslandName(islandId)}】+5 EXP`);
  }
}

function getIslandName(id) {
  if (id === 'center') return '靜宜國際學院島';
  const isl = contentData?.islands?.find(i => i.id === id);
  return isl ? isl.name : id;
}

// 每幀更新角色動作
export function tick(dt) {
  if (!playerMesh || !isWalking || isReducedMotion) return;

  if (walkPathIndex < walkPath.length) {
    const targetNode = walkPath[walkPathIndex];
    const dist = playerMesh.position.distanceTo(targetNode);
    if (dist < 0.2) {
      walkPathIndex++;
      if (walkPathIndex >= walkPath.length) {
        isWalking = false;
        // 停止擺動
        playerMesh.userData.leftLeg.rotation.x = 0;
        playerMesh.userData.rightLeg.rotation.x = 0;
        playerMesh.userData.leftArm.rotation.x = 0;
        playerMesh.userData.rightArm.rotation.x = 0;
      }
    } else {
      const dir = targetNode.clone().sub(playerMesh.position).normalize();
      playerMesh.position.addScaledVector(dir, walkSpeed * dt);
      playerMesh.rotation.y = Math.atan2(dir.x, dir.z);

      playerMesh.userData.walkCycle += dt * 10;
      const swing = Math.sin(playerMesh.userData.walkCycle) * 0.5;
      playerMesh.userData.leftLeg.rotation.x = swing;
      playerMesh.userData.rightLeg.rotation.x = -swing;
      playerMesh.userData.leftArm.rotation.x = -swing;
      playerMesh.userData.rightArm.rotation.x = swing;
    }
  }

  // 旋轉光環
  if (playerMesh.userData.ring) {
    playerMesh.userData.ring.rotation.z += dt * 1.5;
  }
}

// 檢查是否升級
let previousLevel = 1;
function checkLevelUp() {
  const exp = calculateExp();
  const lv = getLevel(exp);
  if (lv > previousLevel) {
    previousLevel = lv;
    showToast(`🎉 恭喜升級！達到等級 Lv.${lv}！`);
  }
}

// 開啟挑戰面板
export function openChallenge(islandId) {
  let questions = [];
  let isCenterFinal = false;

  if (islandId === 'center') {
    isCenterFinal = true;
    const stamps = currentAdventurer?.stamps || [];
    if (stamps.length < 2) {
      alert('🔒 中央島最終挑戰需要先集滿至少 2 枚島章！請先探索其他學程島並完成挑戰。');
      return;
    }
    // 從各島抽 5 題
    const allQuiz = [];
    contentData.islands.forEach(isl => {
      if (isl.quiz) allQuiz.push(...isl.quiz);
    });
    // 洗牌取 5 題
    questions = [...allQuiz].sort(() => 0.5 - Math.random()).slice(0, 5);
  } else {
    const isl = contentData.islands.find(i => i.id === islandId);
    if (!isl || !isl.quiz) {
      alert('這座島目前沒有挑戰。');
      return;
    }
    questions = [...isl.quiz];
  }

  startQuizSession(questions, islandId, isCenterFinal);
}

// 執行測驗流程
function startQuizSession(questions, islandId, isCenterFinal) {
  const modal = document.getElementById('rpg-quiz-modal');
  if (!modal) return;

  let currentIdx = 0;
  let correctCount = 0;

  function renderQuestion() {
    const q = questions[currentIdx];
    modal.querySelector('.quiz-title').textContent = isCenterFinal ? '🏛️ 中央島最終試煉' : `⚔️ ${getIslandName(islandId)} 挑戰`;
    modal.querySelector('.quiz-progress').textContent = `第 ${currentIdx + 1} 題 / 共 ${questions.length} 題`;
    modal.querySelector('.quiz-question').textContent = q.q;

    // 洗牌選項
    const shuffled = [...q.options].sort(() => 0.5 - Math.random());
    const optContainer = modal.querySelector('.quiz-options');
    optContainer.innerHTML = '';

    const expBox = modal.querySelector('.quiz-explanation');
    expBox.hidden = true;
    expBox.textContent = '';

    const nextBtn = modal.querySelector('.quiz-next-btn');
    nextBtn.hidden = true;

    shuffled.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn';
      btn.textContent = opt.text;
      btn.onclick = () => {
        // 鎖定所有選項
        optContainer.querySelectorAll('.quiz-opt-btn').forEach(b => b.disabled = true);
        const isRight = opt.id === q.answer;
        if (isRight) {
          btn.classList.add('correct');
          correctCount++;
          // 計分
          if (currentAdventurer) {
            if (!currentAdventurer.answeredQuestions) currentAdventurer.answeredQuestions = {};
            currentAdventurer.answeredQuestions[q.id] = (currentAdventurer.answeredQuestions[q.id] || 0) + 1;
            saveProgress();
            checkLevelUp();
          }
          expBox.textContent = '✅ 答對了！' + q.explanation;
          expBox.className = 'quiz-explanation success';
        } else {
          btn.classList.add('wrong');
          expBox.textContent = '❌ 答錯了。正確答案是【' + q.options.find(o => o.id === q.answer).text + '】。' + q.explanation;
          expBox.className = 'quiz-explanation fail';
        }
        expBox.hidden = false;

        if (currentIdx < questions.length - 1) {
          nextBtn.hidden = false;
          nextBtn.textContent = '下一題 →';
          nextBtn.onclick = () => {
            currentIdx++;
            renderQuestion();
          };
        } else {
          nextBtn.hidden = false;
          nextBtn.textContent = '查看結果 🏆';
          nextBtn.onclick = () => {
            showResult();
          };
        }
      };
      optContainer.appendChild(btn);
    });
  }

  function showResult() {
    const passThreshold = isCenterFinal ? 4 : 2;
    const isPassed = correctCount >= passThreshold;
    modal.querySelector('.quiz-options').innerHTML = '';
    modal.querySelector('.quiz-explanation').hidden = true;
    modal.querySelector('.quiz-next-btn').hidden = true;

    if (isPassed) {
      if (isCenterFinal) {
        modal.querySelector('.quiz-question').innerHTML = `
          <div class="quiz-result win">
            <h3>🎉 恭喜！你成功通過了中央島最終試煉！</h3>
            <p>答對 ${correctCount} / ${questions.length} 題！你已成為靜宜國際學院的合格冒險家！</p>
            <button class="cert-open-btn" id="btn-open-cert">📜 領取並下載冒險證書</button>
          </div>
        `;
        document.getElementById('btn-open-cert').onclick = () => {
          modal.hidden = true;
          openCertificateModal();
        };
      } else {
        if (!currentAdventurer.stamps) currentAdventurer.stamps = [];
        const isNewStamp = !currentAdventurer.stamps.includes(islandId);
        if (isNewStamp) {
          currentAdventurer.stamps.push(islandId);
          saveProgress();
          checkLevelUp();
        }
        modal.querySelector('.quiz-question').innerHTML = `
          <div class="quiz-result win">
            <h3>🎉 挑戰過關！</h3>
            <p>答對 ${correctCount} / ${questions.length} 題！${isNewStamp ? '獲得 1 枚島章！' : '（重玩不重複發放島章）'}</p>
          </div>
        `;
      }
    } else {
      modal.querySelector('.quiz-question').innerHTML = `
        <div class="quiz-result fail">
          <h3>差一點點！</h3>
          <p>答對 ${correctCount} / ${questions.length} 題（需答對 ${passThreshold} 題以上）。隨時可以再來挑戰！</p>
          <button class="quiz-retry-btn" id="btn-quiz-retry">🔄 再次挑戰</button>
        </div>
      `;
      document.getElementById('btn-quiz-retry').onclick = () => {
        currentIdx = 0;
        correctCount = 0;
        renderQuestion();
      };
    }
  }

  modal.hidden = false;
  renderQuestion();
}

// 冒險證書產生 (Canvas 2D)
export function openCertificateModal() {
  const modal = document.getElementById('rpg-cert-modal');
  if (!modal) return;
  modal.hidden = false;

  const canvas = modal.querySelector('#cert-canvas');
  const ctx = canvas.getContext('2d');
  const nameInput = modal.querySelector('#cert-name-input');
  
  nameInput.value = currentAdventurer ? currentAdventurer.name : '熱心冒險家';

  function drawCert() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 背景底色
    ctx.fillStyle = '#fdfbf7';
    ctx.fillRect(0, 0, w, h);

    // 金色多重外框
    ctx.strokeStyle = '#c5a059';
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.strokeStyle = '#2f7a6b';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    // 標題
    ctx.fillStyle = '#1e3d34';
    ctx.font = 'bold 36px "Huninn", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('靜宜國際學院島 冒險榮譽證書', w / 2, 90);

    ctx.fillStyle = '#666';
    ctx.font = '16px sans-serif';
    ctx.fillText('Providence University International College Adventure Certificate', w / 2, 120);

    // 內文
    const playerName = nameInput.value.trim() || '探險者';
    const exp = calculateExp();
    const lv = getLevel(exp);
    const stampCount = currentAdventurer?.stamps?.length || 3;
    const dateStr = new Date().toLocaleDateString('zh-TW');

    ctx.fillStyle = '#222';
    ctx.font = '24px "Huninn", "Noto Sans TC", sans-serif';
    ctx.fillText(`茲證明冒險者 【 ${playerName} 】`, w / 2, 200);

    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#444';
    ctx.fillText('成功探索靜宜大學國際學院群島，通過各項專業學程挑戰與考驗，', w / 2, 240);
    ctx.fillText(`累計榮譽經驗值 ${exp} EXP，晉升等級 Lv.${lv}，並集齊 ${stampCount} 枚學程島章！`, w / 2, 275);

    // 印章標記
    ctx.beginPath();
    ctx.arc(w - 140, h - 140, 50, 0, Math.PI * 2);
    ctx.strokeStyle = '#d9792f';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#d9792f';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('★ 靜宜認證 ★', w - 140, h - 145);
    ctx.font = '13px sans-serif';
    ctx.fillText(dateStr, w - 140, h - 125);

    // 底部免責聲明
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#888';
    ctx.textAlign = 'right';
    ctx.fillText('本證書為學習紀錄，非官方認證', w - 45, h - 35);
  }

  nameInput.oninput = drawCert;
  drawCert();

  // 下載與列印按鈕
  modal.querySelector('#btn-cert-download').onclick = () => {
    const link = document.createElement('a');
    link.download = `靜宜國際學院島證書_${nameInput.value.trim()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  modal.querySelector('#btn-cert-print').onclick = () => {
    window.print();
  };
}

// 建立或開啟接關碼
export function generateSaveCode() {
  if (!currentAdventurer) return '';
  const str = JSON.stringify(currentAdventurer);
  const b64 = btoa(encodeURIComponent(str));
  let sum = 0;
  for (let i = 0; i < Math.min(8, b64.length); i++) sum += b64.charCodeAt(i);
  return `PUINTERN1.${b64}_${sum}`;
}

export function restoreSaveCode(code) {
  if (!code.startsWith('PUINTERN1.')) {
    throw new Error('格式錯誤：接關碼前綴不符！');
  }
  const part = code.slice('PUINTERN1.'.length);
  const [b64, sumStr] = part.split('_');
  if (!b64 || !sumStr) throw new Error('接關碼內容不完整！');

  let calcSum = 0;
  for (let i = 0; i < Math.min(8, b64.length); i++) calcSum += b64.charCodeAt(i);
  if (calcSum !== parseInt(sumStr, 10)) {
    throw new Error('接關碼校驗碼不符合，請確認無打錯或漏字！');
  }

  const jsonStr = decodeURIComponent(atob(b64));
  const data = JSON.parse(jsonStr);
  if (!data.name) throw new Error('存檔內容遺失角色名稱！');
  currentAdventurer = data;
  saveProgress();
  createPlayerMesh();
  return data;
}

// 設定與更新 UI
function setupUI() {
  updatePassportUI();
  
  // 檢查是否初次到訪需開創冒險者
  if (!currentAdventurer) {
    const setupModal = document.getElementById('rpg-setup-modal');
    if (setupModal) {
      setupModal.hidden = false;
    }
  }
}

export function updatePassportUI() {
  const passport = document.getElementById('rpg-passport-panel');
  if (!passport) return;

  const exp = calculateExp();
  const lv = getLevel(exp);
  const nameEl = passport.querySelector('.passport-name');
  if (nameEl) nameEl.textContent = currentAdventurer ? currentAdventurer.name : '訪客';

  const lvEl = passport.querySelector('.passport-level');
  if (lvEl) lvEl.textContent = `Lv.${lv}（${exp} EXP）`;

  const barEl = passport.querySelector('#exp-bar-fill');
  if (barEl) {
    const levels = contentData?.rpgRules?.levels || [0, 30, 80, 150, 250];
    const curFloor = levels[Math.min(lv - 1, levels.length - 1)] || 0;
    const nextCap = lv < levels.length ? levels[lv] : curFloor + 120;
    const pct = Math.max(4, Math.min(100, ((exp - curFloor) / Math.max(1, nextCap - curFloor)) * 100));
    barEl.style.width = `${pct}%`;
  }

  // 印章狀態（保留編號樣式，以 CSS .unlocked 呈現）
  const stamps = currentAdventurer?.stamps || [];
  ['island-01', 'island-02', 'island-03'].forEach((id, idx) => {
    const stampEl = passport.querySelector(`.stamp-slot-${idx + 1}`);
    if (stampEl) {
      stampEl.classList.toggle('unlocked', stamps.includes(id));
    }
  });

  const saveCodeInput = passport.querySelector('#save-code-input');
  if (saveCodeInput && currentAdventurer) {
    saveCodeInput.value = generateSaveCode();
  }
}

export function createAdventurer(name, style) {
  currentAdventurer = {
    name: name.slice(0, 12),
    style: style || 'explorer',
    visitedIslands: ['center'],
    answeredQuestions: {},
    stamps: []
  };
  saveProgress();
  createPlayerMesh();
  updatePassportUI();
}

export function isRPGMode() { return !!currentAdventurer; }
export function getAdventurer() { return currentAdventurer; }
export function setReducedMotion(v) { isReducedMotion = !!v; }

function showToast(msg) {
  let toast = document.getElementById('rpg-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'rpg-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = 'show';
  setTimeout(() => { toast.className = ''; }, 2800);
}
