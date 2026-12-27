/**
 * rpg.js — RPG 冒險模式模組
 * 冒險者、NPC 挑戰、計分、島章護照、中央島最終試煉、證書、接關碼
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const playerGltfLoader = new GLTFLoader();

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

// 建立 3D 冒險者模型（圓潤 2.5 頭身微縮公仔，與 NPC 同級平滑曲面）
function createPlayerMesh() {
  if (playerMesh && scene) scene.remove(playerMesh);

  const group = new THREE.Group();
  const style = currentAdventurer ? currentAdventurer.style : 'explorer';

  const clothColor = style === 'scholar' ? 0x2d6491 : (style === 'creator' ? 0xc98a3e : 0x1e5f53);
  const accentColor = style === 'scholar' ? 0xd9cbb4 : (style === 'creator' ? 0x3b586e : 0xb55d2b);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7d2b5, roughness: 0.68 });
  const clothMat = new THREE.MeshStandardMaterial({ color: clothColor, roughness: 0.72 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3d2e24, roughness: 0.75 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2c3640, roughness: 0.78 });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), skinMat);
  head.position.y = 0.96;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.272, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hair.position.set(0, 0.99, -0.015);
  group.add(hair);

  const hat = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 18), accentMat);
  hat.rotation.x = Math.PI / 2;
  hat.position.y = 1.07;
  group.add(hat);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.25, 8, 16), clothMat);
  body.position.y = 0.54;
  body.castShadow = true;
  group.add(body);

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.11), accentMat);
  pack.position.set(0, 0.54, -0.18);
  group.add(pack);

  const armGeo = new THREE.CapsuleGeometry(0.05, 0.18, 6, 10);
  const leftArm = new THREE.Mesh(armGeo, clothMat);
  leftArm.position.set(-0.23, 0.55, 0);
  const rightArm = new THREE.Mesh(armGeo, clothMat);
  rightArm.position.set(0.23, 0.55, 0);
  group.add(leftArm, rightArm);

  const legGeo = new THREE.CapsuleGeometry(0.06, 0.16, 6, 10);
  const leftLeg = new THREE.Mesh(legGeo, darkMat);
  leftLeg.position.set(-0.085, 0.22, 0);
  const rightLeg = new THREE.Mesh(legGeo, darkMat);
  rightLeg.position.set(0.085, 0.22, 0);
  group.add(leftLeg, rightLeg);

  const ringGeo = new THREE.RingGeometry(0.36, 0.44, 24);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xe8b856, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.05;
  group.add(ring);

  group.scale.setScalar(1.32);
  group.position.set(-2.0, 2.33, 3.6);
  group.visible = !!currentAdventurer;

  group.userData = { leftLeg, rightLeg, leftArm, rightArm, ring, walkCycle: 0 };
  playerMesh = group;
  scene.add(playerMesh);

  // 若 site/assets/models/player-<style>.glb 存在（具關節階層之 3D 模型），自動無縫替換並綁定關節！
  const playerGlbUrl = `./assets/models/player-${style}.glb?v=17`;
  playerGltfLoader.load(playerGlbUrl, (gltf) => {
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const sc = 1.32 / Math.max(0.01, size.y);
    model.scale.setScalar(sc);
    const sBox = new THREE.Box3().setFromObject(model);
    model.position.y -= sBox.min.y;
    model.traverse(ch => { if (ch.isMesh) { ch.castShadow = true; ch.receiveShadow = true; } });
    group.children.forEach(c => { if (c !== ring) c.visible = false; });
    group.add(model);
    const ud = group.userData;
    const bodyRoot = model.getObjectByName('BodyRoot');
    const head = model.getObjectByName('HeadPivot');
    const armL = model.getObjectByName('ArmLPivot');
    const armR = model.getObjectByName('ArmRPivot');
    const legL = model.getObjectByName('LegLPivot');
    const legR = model.getObjectByName('LegRPivot');
    if (bodyRoot) { ud.bodyRoot = bodyRoot; ud.bodyBaseY = bodyRoot.position.y; }
    if (head) ud.head = head;
    if (armL) ud.leftArm = armL;
    if (armR) ud.rightArm = armR;
    if (legL) ud.leftLeg = legL;
    if (legR) ud.rightLeg = legR;
  }, undefined, () => {});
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

// 儲存進度並通知雲端自動同步
function saveProgress() {
  if (!currentAdventurer || !currentAdventurer.name) return;
  try {
    localStorage.setItem(STORAGE_PREFIX + currentAdventurer.name, JSON.stringify(currentAdventurer));
    localStorage.setItem(LAST_PLAYER_KEY, currentAdventurer.name);
  } catch (e) {}
  updatePassportUI();
  window.dispatchEvent(new CustomEvent('rpg-progress-changed'));
}

// #10 讓個人頁面可直接切換玩家名稱與 3D 主角造型
export function setAdventurerAppearance(name, style) {
  if (!currentAdventurer) {
    currentAdventurer = { name: name || '方濟旅人', style: style || 'explorer', visitedIslands: ['center'], answeredQuestions: {}, stamps: [], foundAnimals: [] };
  } else {
    if (name) currentAdventurer.name = name;
    if (style) currentAdventurer.style = style;
  }
  saveProgress();
  createPlayerMesh();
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
    'center':    new THREE.Vector3(-2.0, 2.33, 3.6),
    'island-01': new THREE.Vector3(18.0, 2.08, -11.5),
    'island-02': new THREE.Vector3(24.5, 1.93, 3.5),
    'island-03': new THREE.Vector3(16.0, 2.13, 16.5),
    'island-04': new THREE.Vector3(-12.5, 2.83, -18.5),
    'island-05': new THREE.Vector3(3.5, 3.03, -22.0),
    'island-06': new THREE.Vector3(-24.5, 2.28, -8.5),
    'island-07': new THREE.Vector3(-22.5, 1.83, 5.5),
    'island-08': new THREE.Vector3(-4.0, 2.03, 17.5),
    'island-09': new THREE.Vector3(6.5, 2.18, 21.0),
    'island-10': new THREE.Vector3(-16.5, 1.93, 18.5),
    'weather':   new THREE.Vector3(-32.0, 1.68, 14.5)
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

// 標記登島（即使未命名也自動以訪客身分記錄探索進度，方便新生集章）
export function markVisited(islandId) {
  if (!currentAdventurer) {
    currentAdventurer = { name: '方濟訪客', style: 'explorer', visitedIslands: ['center'], answeredQuestions: {}, stamps: [], foundAnimals: [] };
  }
  if (!currentAdventurer.visitedIslands) currentAdventurer.visitedIslands = [];
  if (!currentAdventurer.visitedIslands.includes(islandId)) {
    currentAdventurer.visitedIslands.push(islandId);
    saveProgress();
    checkLevelUp();
    if (islandId !== 'center' && islandId !== 'weather') {
      showToast(`已點亮探索章【${getIslandName(islandId)}】+5 EXP`);
    }
  }
}

export function markAnimalFound(animalId) {
  if (!currentAdventurer) {
    currentAdventurer = { name: '方濟訪客', style: 'explorer', visitedIslands: ['center'], answeredQuestions: {}, stamps: [], foundAnimals: [] };
  }
  if (!currentAdventurer.foundAnimals) currentAdventurer.foundAnimals = [];
  if (!currentAdventurer.foundAnimals.includes(animalId)) {
    currentAdventurer.foundAnimals.push(animalId);
    saveProgress();
    const a = contentData?.animals?.find(x => x.id === animalId);
    const total = contentData?.animals?.length || 9;
    showToast(`遇見極地夥伴【${a ? a.name : animalId}】(${currentAdventurer.foundAnimals.length}/${total})`);
  }
}

export function getStampStats() {
  const islands = contentData?.islands || [];
  const visitedIds = (currentAdventurer?.visitedIslands || []).filter(id => islands.some(i => i.id === id));
  const clearedIds = (currentAdventurer?.stamps || []).filter(id => islands.some(i => i.id === id));
  const mergedIslandStamps = Array.from(new Set([...visitedIds, ...clearedIds]));
  const animals = currentAdventurer?.foundAnimals || [];
  return {
    totalIslands: islands.length || 10,
    visitedCount: visitedIds.length,
    clearedCount: clearedIds.length,
    islandStampCount: mergedIslandStamps.length,
    animalCount: animals.length,
    totalAnimals: contentData?.animals?.length || 9,
    visitedIds,
    clearedIds,
    foundAnimals: animals,
  };
}

function getIslandName(id) {
  if (id === 'center') return '靜宜國際學院島';
  const isl = contentData?.islands?.find(i => i.id === id);
  return isl ? isl.name : id;
}

// 每幀更新角色動作（包含自然呼吸、流暢轉向、步態節奏與軀幹微擺）
export function tick(dt) {
  if (!playerMesh || isReducedMotion) return;
  const ud = playerMesh.userData;
  const nowSec = performance.now() * 0.001;
  const damp = Math.min(1, dt * 8);
  const br = ud.bodyRoot;
  const brBaseY = ud.bodyBaseY ?? 0;

  if (isWalking && walkPathIndex < walkPath.length) {
    const targetNode = walkPath[walkPathIndex];
    const dist = playerMesh.position.distanceTo(targetNode);
    if (dist < 0.22) {
      walkPathIndex++;
      if (walkPathIndex >= walkPath.length) {
        isWalking = false;
      }
    } else {
      const dir = targetNode.clone().sub(playerMesh.position).normalize();
      playerMesh.position.addScaledVector(dir, walkSpeed * dt);
      const targetYaw = Math.atan2(dir.x, dir.z);
      let diff = ((targetYaw - playerMesh.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      playerMesh.rotation.y += diff * Math.min(1, dt * 8);

      ud.walkCycle += dt * 11;
      const s = Math.sin(ud.walkCycle);
      const bounce = Math.abs(s);
      if (ud.leftLeg) ud.leftLeg.rotation.x = s * 0.62;
      if (ud.rightLeg) ud.rightLeg.rotation.x = -s * 0.62;
      if (ud.leftArm) {
        ud.leftArm.rotation.x = -s * 0.52;
        ud.leftArm.rotation.z = 0.08 + bounce * 0.05;
      }
      if (ud.rightArm) {
        ud.rightArm.rotation.x = s * 0.52;
        ud.rightArm.rotation.z = -0.08 - bounce * 0.05;
      }
      if (br) {
        br.position.y = brBaseY + bounce * 0.05;
        br.rotation.z = s * 0.05;
        br.rotation.y = s * 0.06;
      }
      if (ud.head) {
        ud.head.rotation.y *= (1 - damp);
        ud.head.rotation.z = -s * 0.035;
        ud.head.rotation.x = bounce * 0.05;
      }
    }
  } else {
    // 待命自然呼吸＋好奇張望＋平滑回正
    const breath = Math.sin(nowSec * 2.4);
    if (ud.leftLeg) ud.leftLeg.rotation.x *= (1 - damp);
    if (ud.rightLeg) ud.rightLeg.rotation.x *= (1 - damp);
    if (ud.leftArm) {
      ud.leftArm.rotation.x *= (1 - damp);
      ud.leftArm.rotation.z += (0.05 + breath * 0.03 - ud.leftArm.rotation.z) * damp;
    }
    if (ud.rightArm) {
      ud.rightArm.rotation.x *= (1 - damp);
      ud.rightArm.rotation.z += (-0.05 - breath * 0.03 - ud.rightArm.rotation.z) * damp;
    }
    if (br) {
      br.position.y += (brBaseY + breath * 0.012 - br.position.y) * damp;
      br.scale.y = 1 + breath * 0.018;
      br.rotation.z *= (1 - damp);
      br.rotation.y *= (1 - damp);
    }
    if (ud.head) {
      ud.head.rotation.y = Math.sin(nowSec * 0.9) * 0.26;
      ud.head.rotation.z = Math.sin(nowSec * 0.65) * 0.06;
    }
  }

  // 旋轉光環
  if (ud.ring) {
    ud.ring.rotation.z += dt * 1.5;
  }
}

// 檢查是否升級
let previousLevel = 1;
function checkLevelUp() {
  const exp = calculateExp();
  const lv = getLevel(exp);
  if (lv > previousLevel) {
    previousLevel = lv;
    showToast(`探索等級提升至 Lv.${lv}`);
  }
}

// 開啟挑戰面板（支援合併教師端於 Supabase 建立的自訂題庫）
export function openChallenge(islandId, extraQuestions = []) {
  let questions = [];
  let isCenterFinal = false;

  if (islandId === 'center') {
    isCenterFinal = true;
    const unlockNeed = contentData?.rpgRules?.centerUnlockStamps || 5;
    const stats = getStampStats();
    if (stats.islandStampCount < unlockNeed) {
      alert(`中央島綜合挑戰需先收集至少 ${unlockNeed} 枚主題島章（目前 ${stats.islandStampCount}/${stats.totalIslands} 枚）！請先探索外圈各主題島。`);
      return;
    }
    const allQuiz = [];
    contentData.islands.forEach(isl => {
      if (isl.quiz) allQuiz.push(...isl.quiz);
    });
    questions = [...allQuiz].sort(() => 0.5 - Math.random()).slice(0, 5);
  } else {
    const isl = contentData.islands.find(i => i.id === islandId);
    const baseQs = (isl && isl.quiz) ? [...isl.quiz] : [];
    const merged = [...baseQs, ...(Array.isArray(extraQuestions) ? extraQuestions : [])];
    if (!merged.length) {
      alert('這座島目前沒有挑戰。');
      return;
    }
    questions = merged;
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
    modal.querySelector('.quiz-title').textContent = isCenterFinal ? '中央島綜合試煉' : `${getIslandName(islandId)}・學程測驗`;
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
          expBox.textContent = '答對了。' + q.explanation;
          expBox.className = 'quiz-explanation success';
        } else {
          btn.classList.add('wrong');
          expBox.textContent = '答案為「' + q.options.find(o => o.id === q.answer).text + '」。' + q.explanation;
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

  // 8 座主題島章狀態動態渲染
  const stats = getStampStats();
  const stampsGrid = passport.querySelector('#passport-stamps-grid');
  if (stampsGrid && contentData?.islands) {
    stampsGrid.textContent = '';
    contentData.islands.forEach((isl, idx) => {
      const cleared = stats.clearedIds.includes(isl.id);
      const visited = stats.visitedIds.includes(isl.id);
      const card = document.createElement('div');
      card.className = `stamp-card${cleared ? ' unlocked' : visited ? ' visited' : ''}`;
      const circ = document.createElement('div');
      circ.className = 'stamp-circle';
      circ.textContent = cleared ? '★' : String(idx + 1).padStart(2, '0');
      const lbl = document.createElement('span');
      lbl.textContent = (isl.name || '').replace(/學士學位學程島|學士學位學島|學位學程島|（GMBA）|（GMET）/g, '').slice(0, 7);
      const sub = document.createElement('small');
      sub.textContent = cleared ? '測驗通過' : visited ? '已登島' : '未探索';
      card.append(circ, lbl, sub);
      stampsGrid.appendChild(card);
    });
  }

  // 極地動物圖鑑
  const animalGrid = passport.querySelector('#passport-animals-grid');
  if (animalGrid && contentData?.animals) {
    animalGrid.textContent = '';
    contentData.animals.forEach(a => {
      const found = stats.foundAnimals.includes(a.id);
      const chip = document.createElement('div');
      chip.className = `animal-stamp${found ? ' found' : ''}`;
      chip.textContent = found ? a.name : '未發現';
      animalGrid.appendChild(chip);
    });
  }

  // 更新頂部/工具列集章計數
  const badge = document.getElementById('stamp-count-badge');
  if (badge) badge.textContent = `${stats.islandStampCount}/${stats.totalIslands}`;

  renderRewardsModal();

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
    stamps: [],
    foundAnimals: []
  };
  saveProgress();
  createPlayerMesh();
  updatePassportUI();
}

// ─────────────────────────────────────────────────────────────────────────────
// 獎勵收藏室 & 實體活動換獎圖卡（Canvas 2D 原創產製，供新生／高中生下載或現場核對）
// ─────────────────────────────────────────────────────────────────────────────
function makeRedemptionCode(name, rewardId) {
  const seedStr = `${name || 'PUIC'}-${rewardId}-${new Date().toISOString().slice(0, 10)}`;
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `PUIC-${(h >>> 0).toString(36).toUpperCase().slice(0, 6)}`;
}

export function downloadRewardCard(reward) {
  const stats = getStampStats();
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 580;
  const ctx = canvas.getContext('2d');

  // 卡片底色與精緻建築邊框
  ctx.fillStyle = '#f8f4ec';
  ctx.fillRect(0, 0, 960, 580);
  ctx.fillStyle = reward.themeColor || '#1e5f53';
  ctx.fillRect(0, 0, 960, 150);

  ctx.strokeStyle = reward.accentColor || '#d49a4a';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, 916, 536);

  // 標題
  ctx.fillStyle = '#f8f4ec';
  ctx.font = 'bold 34px "Noto Serif TC", serif';
  ctx.fillText(reward.title, 54, 82);
  ctx.font = '500 17px "Inter", sans-serif';
  ctx.fillStyle = 'rgba(248,244,236,0.82)';
  ctx.fillText(`PROVIDENCE UNIVERSITY INTERNATIONAL COLLEGE · ${reward.titleEn}`, 54, 116);

  // 中段資訊
  const playerName = currentAdventurer?.name || '方濟訪客';
  const code = makeRedemptionCode(playerName, reward.id);
  const dateStr = new Date().toLocaleDateString('zh-TW');

  ctx.fillStyle = '#1d2a2f';
  ctx.font = 'bold 26px "Noto Serif TC", serif';
  ctx.fillText(`探索者：${playerName}`, 54, 225);

  ctx.font = '18px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#4e6068';
  ctx.fillText(`已收集主題島章：${stats.islandStampCount} / ${stats.totalIslands} 枚`, 54, 272);
  ctx.fillText(`已遇見極地動物：${stats.animalCount} / ${stats.totalAnimals} 種`, 54, 308);
  ctx.fillText(`探索日期：${dateStr}`, 54, 344);

  // 活動兌換序號框（供現場攤位核對換小獎品）
  ctx.fillStyle = '#efe8db';
  ctx.fillRect(54, 386, 500, 98);
  ctx.strokeStyle = reward.themeColor || '#1e5f53';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 386, 500, 98);
  ctx.fillStyle = '#4e6068';
  ctx.font = '600 14px "Noto Sans TC", sans-serif';
  ctx.fillText('新生／高中生參訪現場核對序號', 74, 418);
  ctx.fillStyle = reward.themeColor || '#1e5f53';
  ctx.font = 'bold 34px "Inter", monospace';
  ctx.fillText(code, 74, 464);

  // 右側原創微縮島嶼徽章
  ctx.beginPath();
  ctx.arc(760, 340, 118, 0, Math.PI * 2);
  ctx.fillStyle = reward.themeColor || '#1e5f53';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = reward.accentColor || '#d49a4a';
  ctx.stroke();

  ctx.fillStyle = '#f8f4ec';
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px "Noto Serif TC", serif';
  ctx.fillText('靜宜國際學院', 760, 326);
  ctx.font = '600 16px "Inter", sans-serif';
  ctx.fillText('STAMP COLLECTED', 760, 358);
  ctx.font = '14px "Noto Sans TC", sans-serif';
  ctx.fillText(dateStr, 760, 388);

  // 底部免責聲明
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7c8b92';
  ctx.font = '13px "Noto Sans TC", sans-serif';
  ctx.fillText('本圖卡為活動探索紀念與集章憑證，非正式學位或官方認證。', 915, 536);

  const link = document.createElement('a');
  link.download = `靜宜國際學院島_${reward.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function renderRewardsModal() {
  const list = document.getElementById('rewards-list');
  const summary = document.getElementById('rewards-progress-summary');
  if (!list || !contentData?.rewards) return;
  const stats = getStampStats();
  if (summary) {
    summary.textContent = `目前進度：主題島章 ${stats.islandStampCount}/${stats.totalIslands} 枚・極地動物 ${stats.animalCount}/${stats.totalAnimals} 種`;
  }
  list.textContent = '';
  contentData.rewards.forEach(r => {
    const unlocked = stats.islandStampCount >= r.needIslands && stats.animalCount >= r.needAnimals;
    const card = document.createElement('div');
    card.className = `reward-card${unlocked ? ' unlocked' : ''}`;

    const head = document.createElement('div');
    head.className = 'reward-head';
    const dot = document.createElement('span');
    dot.className = 'reward-swatch';
    dot.style.background = r.themeColor;
    const info = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = r.title;
    const desc = document.createElement('p');
    desc.textContent = r.desc;
    info.append(title, desc);
    head.append(dot, info);

    const footer = document.createElement('div');
    footer.className = 'reward-footer';
    const cond = document.createElement('span');
    cond.className = 'reward-cond';
    cond.textContent = unlocked ? '已達成條件，可下載紀念卡' : `條件：${r.needIslands} 島章 + ${r.needAnimals} 動物`;
    const btn = document.createElement('button');
    btn.className = unlocked ? 'tool-btn primary' : 'tool-btn ghost';
    btn.disabled = !unlocked;
    btn.textContent = unlocked ? '下載圖卡 PNG' : '尚未解鎖';
    btn.onclick = () => downloadRewardCard(r);
    footer.append(cond, btn);

    card.append(head, footer);
    list.appendChild(card);
  });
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
