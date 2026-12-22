/**
 * living.js — 生活感模式模組
 * 居民散步、對話、交易、小動物、雲鳥帆船、日夜燈光
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const gltfLoader = new GLTFLoader();
const customModelCache = new Map();

const AVAILABLE_GLB_SLUGS = new Set([
  'hana', 'marco', 'pixel', 'iris', 'leo', 'novabot',
  'lyra', 'claire', 'mia', 'ethan'
]);

const AVAILABLE_ANIMAL_GLBS = new Set([
  'squirrel', 'rabbit', 'duck', 'butterfly', 'cat',
  'hedgehog', 'penguin', 'whale', 'seal'
]);

function angleLerp(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * Math.min(1, t);
}

function bindArticulatedParts(wrapperGroup, model) {
  const ud = wrapperGroup.userData;
  const pick = (name) => model.getObjectByName(name) || null;
  const bodyRoot = pick('BodyRoot');
  const head = pick('HeadPivot');
  const armL = pick('ArmLPivot');
  const armR = pick('ArmRPivot');
  const legL = pick('LegLPivot');
  const legR = pick('LegRPivot');
  if (bodyRoot) { ud.bodyRoot = bodyRoot; ud.bodyBaseY = bodyRoot.position.y; }
  if (head) ud.head = head;
  if (armL) ud.leftArm = armL;
  if (armR) ud.rightArm = armR;
  if (legL) ud.leftLeg = legL;
  if (legR) ud.rightLeg = legR;
  // 動物專屬關節
  const tail = pick('TailPivot');
  const wingL = pick('WingLPivot');
  const wingR = pick('WingRPivot');
  const earL = pick('EarLPivot');
  const earR = pick('EarRPivot');
  const finL = pick('FinLPivot');
  const finR = pick('FinRPivot');
  const legBL = pick('LegBLPivot');
  const legBR = pick('LegBRPivot');
  if (tail) ud.tail = tail;
  if (wingL) ud.leftWing = wingL;
  if (wingR) ud.rightWing = wingR;
  if (earL) ud.earL = earL;
  if (earR) ud.earR = earR;
  if (finL) ud.finL = finL;
  if (finR) ud.finR = finR;
  if (legBL) ud.legBL = legBL;
  if (legBR) ud.legBR = legBR;
}

// 若該角色有對應的 Unity / Blender 3D .glb 檔，自動載入替換並綁定關節群組
function tryAttachUnityGLB(wrapperGroup, modelSlug, targetHeight = 1.25) {
  if (!modelSlug || !AVAILABLE_GLB_SLUGS.has(modelSlug)) return;
  const url = `./assets/models/${modelSlug}.glb?v=14`;
  const applyModel = (gltf) => {
    const model = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scale = targetHeight / Math.max(0.01, size.y);
    model.scale.setScalar(scale);
    const scaledBox = new THREE.Box3().setFromObject(model);
    model.position.y -= scaledBox.min.y;
    model.traverse(ch => {
      if (ch.isMesh) { ch.castShadow = true; ch.receiveShadow = true; }
    });
    wrapperGroup.children.forEach(c => { c.visible = false; });
    wrapperGroup.add(model);
    wrapperGroup.userData.glbModel = model;
    bindArticulatedParts(wrapperGroup, model);
  };
  if (customModelCache.has(url)) {
    const cached = customModelCache.get(url);
    if (cached) applyModel(cached);
    return;
  }
  gltfLoader.load(url, (gltf) => {
    customModelCache.set(url, gltf);
    applyModel(gltf);
  }, undefined, () => customModelCache.set(url, null));
}

// 載入精雕圓潤動物 .glb 模型並綁定關節（取代低面像素方塊動物）
function tryAttachAnimalGLB(wrapperGroup, animalType) {
  if (!animalType || !AVAILABLE_ANIMAL_GLBS.has(animalType)) return;
  const heightMap = {
    squirrel: 0.62, rabbit: 0.68, duck: 0.56, butterfly: 0.36,
    cat: 0.72, hedgehog: 0.48, penguin: 0.88, whale: 1.45, seal: 0.64
  };
  const targetHeight = heightMap[animalType] || 0.65;
  const url = `./assets/models/animal-${animalType}.glb?v=14`;
  const applyModel = (gltf) => {
    const model = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const refDim = animalType === 'butterfly' ? Math.max(size.x, size.z) : size.y;
    const scale = targetHeight / Math.max(0.01, refDim);
    model.scale.setScalar(scale);
    const scaledBox = new THREE.Box3().setFromObject(model);
    if (animalType !== 'whale' && animalType !== 'butterfly') {
      model.position.y -= scaledBox.min.y;
    }
    model.traverse(ch => {
      if (ch.isMesh) { ch.castShadow = true; ch.receiveShadow = true; }
    });
    wrapperGroup.children.forEach(c => { c.visible = false; });
    wrapperGroup.add(model);
    wrapperGroup.userData.glbModel = model;
    bindArticulatedParts(wrapperGroup, model);
  };
  if (customModelCache.has(url)) {
    const cached = customModelCache.get(url);
    if (cached) applyModel(cached);
    return;
  }
  gltfLoader.load(url, (gltf) => {
    customModelCache.set(url, gltf);
    applyModel(gltf);
  }, undefined, () => customModelCache.set(url, null));
}

let scene, camera, renderer;
let contentData = null;
let isLowQuality = false;
let isReducedMotion = false;
let residentClickCallback = null;
let animalClickCallback = null;

// 居民與小人物列表
const residents = [];
const deliveryPeople = [];
const animals = [];
const clouds = [];
const birds = [];
const boats = [];
const fireflies = [];
const shells = [];

// 訪客背包 (存 localStorage)
const STORAGE_KEY_BACKPACK = 'puisle_backpack';
let backpack = { '🐚': 3 };

function loadBackpack() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BACKPACK);
    if (raw) backpack = JSON.parse(raw);
    if (typeof backpack['🐚'] !== 'number') backpack['🐚'] = 3;
  } catch (e) {
    backpack = { '🐚': 3 };
  }
}

function saveBackpack() {
  try {
    localStorage.setItem(STORAGE_KEY_BACKPACK, JSON.stringify(backpack));
  } catch (e) {}
  window.dispatchEvent(new CustomEvent('backpack-updated', { detail: backpack }));
}

// 建立圓潤 2.5 頭身微縮公仔角色（平滑曲面著色，無像素方塊感，依三視圖配備專屬造型）
// 手繪 256×256 五官貼圖（對應三視圖：亮眼高光、彎眉、柔和腮紅與微笑弧線）
let _cachedFaceTex = null;
function makeVinylFaceTexture() {
  if (_cachedFaceTex) return _cachedFaceTex;
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // 柔和蜜桃腮紅
  const drawBlush = (cx, cy) => {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 28);
    g.addColorStop(0, 'rgba(235, 132, 114, 0.55)');
    g.addColorStop(1, 'rgba(235, 132, 114, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fill();
  };
  drawBlush(68, 154);
  drawBlush(188, 154);

  // 彎彎自然眉毛
  ctx.strokeStyle = '#3d2a20';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(92, 108, 22, Math.PI * 1.2, Math.PI * 1.75); ctx.stroke();
  ctx.beginPath(); ctx.arc(164, 108, 22, Math.PI * 1.25, Math.PI * 1.8); ctx.stroke();

  // 深棕亮眼＋白色光點
  const drawEye = (cx, cy) => {
    ctx.fillStyle = '#2d1e17';
    ctx.beginPath(); ctx.ellipse(cx, cy, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx - 5, cy - 6, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 4, cy + 5, 2.6, 0, Math.PI * 2); ctx.fill();
  };
  drawEye(92, 128);
  drawEye(164, 128);

  // 小巧鼻頭微紅點
  ctx.fillStyle = 'rgba(218, 130, 108, 0.55)';
  ctx.beginPath(); ctx.ellipse(128, 148, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();

  // 親切微笑弧線
  ctx.strokeStyle = '#5c392b';
  ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.arc(128, 156, 20, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  _cachedFaceTex = tex;
  return tex;
}

function makeBotVisorTexture() {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#132229';
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = '#56e8cf';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  // 兩個微笑弧形眼睛
  ctx.beginPath(); ctx.arc(40, 34, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(88, 34, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  // 微笑嘴弧
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(64, 40, 9, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCharacterMesh(cfg = {}) {
  const group = new THREE.Group();
  const archetype = cfg.archetype || 'default';

  // Nova-Bot 專屬圓潤陶瓷 AI 助教機器人（完全對應三視圖）
  if (archetype === 'novabot') {
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ec, roughness: 0.32, metalness: 0.06 });
    const capeMat = new THREE.MeshStandardMaterial({ color: 0x23594d, roughness: 0.72 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xc98a4b, roughness: 0.4, metalness: 0.35 });

    // 圓潤頭殼
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 16), ceramicMat);
    head.scale.set(1.06, 0.94, 0.98);
    head.position.y = 0.82;
    head.castShadow = true;
    group.add(head);

    // 弧面微笑螢幕臉
    const visor = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.19),
      new THREE.MeshBasicMaterial({ map: makeBotVisorTexture() })
    );
    visor.position.set(0, 0.82, 0.255);
    group.add(visor);

    // 側耳圓蓋
    for (const sx of [-0.28, 0.28]) {
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 14), ceramicMat);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(sx, 0.82, 0);
      group.add(ear);
    }

    // 銅色天線＋發光琥珀球
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.16, 8), copperMat);
    ant.position.y = 1.13;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffbf5e }));
    tip.position.y = 1.23;
    group.add(ant, tip);

    // 圓潤蛋型身體
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), ceramicMat);
    body.scale.set(1, 1.15, 0.95);
    body.position.y = 0.42;
    body.castShadow = true;
    group.add(body);

    // 深松綠圍巾與小披肩
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.048, 10, 20), capeMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.59;
    const cape = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.34, 14, 1, true, Math.PI * 0.65, Math.PI * 0.7), capeMat);
    cape.position.set(0, 0.44, -0.04);
    cape.rotation.y = Math.PI;
    group.add(scarf, cape);

    // 圓潤小手臂與短圓腳
    const leftArm = new THREE.Group();
    const laM = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.14, 6, 10), ceramicMat);
    laM.position.y = -0.07; leftArm.add(laM); leftArm.position.set(-0.24, 0.50, 0);
    const rightArm = new THREE.Group();
    const raM = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.14, 6, 10), ceramicMat);
    raM.position.y = -0.07; rightArm.add(raM); rightArm.position.set(0.24, 0.50, 0);
    const leftLeg = new THREE.Group();
    const llM = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.08, 6, 10), ceramicMat);
    llM.position.y = -0.05; leftLeg.add(llM); leftLeg.position.set(-0.09, 0.18, 0);
    const rightLeg = new THREE.Group();
    const rlM = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.08, 6, 10), ceramicMat);
    rlM.position.y = -0.05; rightLeg.add(rlM); rightLeg.position.set(0.09, 0.18, 0);
    group.add(leftArm, rightArm, leftLeg, rightLeg);

    group.userData = { leftArm, rightArm, leftLeg, rightLeg, head, isWaving: false, waveTimer: 0, walkCycle: 0, isHoverBot: true };
    return group;
  }

  // 人類圓潤微縮公仔（2.5 頭身，平滑高細分曲面＋腮紅＋專屬髮型配件）
  const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin || 0xf7d2b5, roughness: 0.68 });
  const clothMat = new THREE.MeshStandardMaterial({ color: cfg.cloth || 0x23594d, roughness: 0.72 });
  const innerMat = new THREE.MeshStandardMaterial({ color: cfg.inner || 0xf6f0e4, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: cfg.pants || 0x3b4856, roughness: 0.78 });
  const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair || 0x45352b, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: cfg.shoe || 0x6b4a35, roughness: 0.7 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x261e1a, roughness: 0.35 });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xf0a090, transparent: true, opacity: 0.55 });

  // 圓潤大頭
  const head = new THREE.Group();
  head.position.y = 0.86;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), skinMat);
  skull.scale.set(1.03, 0.96, 0.98);
  skull.castShadow = true;
  head.add(skull);

  // 貼合臉部的手繪五官曲面（亮眼高光＋彎眉＋腮紅＋微笑）＋小耳
  const facePatch = new THREE.Mesh(
    new THREE.SphereGeometry(0.244, 18, 14, -Math.PI * 0.28, Math.PI * 0.56, Math.PI * 0.26, Math.PI * 0.48),
    new THREE.MeshBasicMaterial({ map: makeVinylFaceTexture(), transparent: true, depthWrite: false })
  );
  facePatch.rotation.y = Math.PI / 2;
  head.add(facePatch);

  for (const sx of [-0.235, 0.235]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), skinMat);
    ear.position.set(sx, -0.01, 0);
    head.add(ear);
  }

  // 立體分層瀏海（貼合額頭，貼近三視圖髮流）
  [-0.09, 0.0, 0.09].forEach((bx, bi) => {
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.085 - Math.abs(bi - 1) * 0.01, 12, 10), hairMat);
    bang.scale.set(1.1, 0.65, 0.55);
    bang.position.set(bx, 0.145, 0.195);
    head.add(bang);
  });

  // 髮型與頭飾（依角色區分：鮑伯頭、低馬尾、毛帽、清爽短髮）
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.255, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(0, 0.02, -0.015);
  hairCap.rotation.x = -0.18;
  head.add(hairCap);

  if (archetype === 'hana' || cfg.hairStyle === 'bob') {
    // 鮑伯短髮側垂髮量
    for (const sx of [-0.20, 0.20]) {
      const sideHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.14, 6, 10), hairMat);
      sideHair.position.set(sx, -0.06, -0.02);
      head.add(sideHair);
    }
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.235, 16, 12), hairMat);
    backHair.scale.set(1.05, 0.95, 0.72);
    backHair.position.set(0, -0.04, -0.11);
    head.add(backHair);
  } else if (archetype === 'iris' || cfg.hairStyle === 'ponytail') {
    // 知性低馬尾
    const pony = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.14, 6, 10), hairMat);
    pony.position.set(0, -0.10, -0.26);
    pony.rotation.x = 0.45;
    head.add(pony);
  } else if (archetype === 'pixel' || cfg.hairStyle === 'beanie') {
    // 針織毛帽
    const beanieMat = new THREE.MeshStandardMaterial({ color: 0xc9943e, roughness: 0.85 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.268, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), beanieMat);
    dome.position.y = 0.04;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.045, 8, 18), beanieMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = 0.08;
    head.add(dome, cuff);
  }

  // 圓框眼鏡（Hana 等學者型）
  if (archetype === 'hana' || cfg.glasses) {
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x5c4230, roughness: 0.4, metalness: 0.3 });
    for (const sx of [-0.078, 0.078]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.009, 6, 16), glassMat);
      rim.position.set(sx, 0.01, 0.238);
      head.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.01, 0.01), glassMat);
    bridge.position.set(0, 0.015, 0.238);
    head.add(bridge);
  }
  group.add(head);

  // 圓潤軀幹與外套
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.22, 8, 16), clothMat);
  torso.position.y = 0.47;
  torso.castShadow = true;
  group.add(torso);

  // 內搭領口／襯衫前片
  const frontV = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.22, 0.04), innerMat);
  frontV.position.set(0, 0.48, 0.135);
  group.add(frontV);

  // 角色專屬服飾與隨身配件（對應三視圖）
  if (archetype === 'hana') {
    // 霧藍圍巾＋百褶裙＋導覽筆記本
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0x4b7496, roughness: 0.8 });
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.042, 8, 18), scarfMat);
    scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.63;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.20, 16), pantsMat);
    skirt.position.y = 0.29;
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.035), innerMat);
    book.position.set(-0.19, 0.43, 0.14); book.rotation.y = 0.35;
    group.add(scarf, skirt, book);
  } else if (archetype === 'marco') {
    // 棕色皮革斜背包
    const bagMat = new THREE.MeshStandardMaterial({ color: 0x9c6b43, roughness: 0.72 });
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.07), bagMat);
    bag.position.set(0.17, 0.35, 0.04);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.015, 6, 16), bagMat);
    strap.position.set(0, 0.48, 0); strap.rotation.y = Math.PI / 4; strap.rotation.x = 0.55;
    group.add(bag, strap);
  } else if (archetype === 'pixel') {
    // 頸掛耳機＋胸前復古相機
    const hpMat = new THREE.MeshStandardMaterial({ color: 0x3b586e, roughness: 0.5 });
    const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 16), hpMat);
    hpBand.rotation.x = Math.PI / 2; hpBand.position.y = 0.62;
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.05), new THREE.MeshStandardMaterial({ color: 0x3c434a, roughness: 0.45 }));
    camBody.position.set(0, 0.44, 0.17);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.035, 12), new THREE.MeshStandardMaterial({ color: 0xd8dee4, metalness: 0.5, roughness: 0.3 }));
    lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.44, 0.205);
    group.add(hpBand, camBody, lens);
  } else if (archetype === 'iris') {
    // 長版大衣下擺＋手持平板
    const coatHem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.24, 16), clothMat);
    coatHem.position.y = 0.30;
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.19, 0.022), new THREE.MeshStandardMaterial({ color: 0x2c3640, roughness: 0.35 }));
    tablet.position.set(-0.20, 0.44, 0.13); tablet.rotation.y = 0.4;
    group.add(coatHem, tablet);
  } else if (archetype === 'leo') {
    // 暖棕探險後背包＋手持黃銅望遠鏡
    const packMat = new THREE.MeshStandardMaterial({ color: 0xb57642, roughness: 0.78 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.12), packMat);
    pack.position.set(0, 0.48, -0.18);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0xc99642, metalness: 0.55, roughness: 0.35 }));
    scope.rotation.x = Math.PI / 2; scope.position.set(0.21, 0.38, 0.14);
    group.add(pack, scope);
  } else if (cfg.scarfColor) {
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.036, 8, 16), new THREE.MeshStandardMaterial({ color: cfg.scarfColor, roughness: 0.8 }));
    scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.62;
    group.add(scarf);
  }

  // 圓潤手臂與圓球手掌
  const armGeo = new THREE.CapsuleGeometry(0.048, 0.16, 6, 10);
  const handGeo = new THREE.SphereGeometry(0.046, 10, 8);
  const leftArm = new THREE.Group();
  const laMesh = new THREE.Mesh(armGeo, clothMat); laMesh.position.y = -0.09;
  const lhMesh = new THREE.Mesh(handGeo, skinMat); lhMesh.position.y = -0.20;
  leftArm.add(laMesh, lhMesh);
  leftArm.position.set(-0.20, 0.56, 0);

  const rightArm = new THREE.Group();
  const raMesh = new THREE.Mesh(armGeo, clothMat); raMesh.position.y = -0.09;
  const rhMesh = new THREE.Mesh(handGeo, skinMat); rhMesh.position.y = -0.20;
  rightArm.add(raMesh, rhMesh);
  rightArm.position.set(0.20, 0.56, 0);
  group.add(leftArm, rightArm);

  // 雙腿與圓頭鞋
  const legGeo = new THREE.CapsuleGeometry(0.055, 0.14, 6, 10);
  const shoeGeo = new THREE.SphereGeometry(0.064, 10, 8);
  const leftLeg = new THREE.Group();
  const llMesh = new THREE.Mesh(legGeo, pantsMat); llMesh.position.y = -0.10;
  const lsMesh = new THREE.Mesh(shoeGeo, shoeMat); lsMesh.scale.set(0.95, 0.65, 1.35); lsMesh.position.set(0, -0.21, 0.025);
  leftLeg.add(llMesh, lsMesh);
  leftLeg.position.set(-0.075, 0.25, 0);

  const rightLeg = new THREE.Group();
  const rlMesh = new THREE.Mesh(legGeo, pantsMat); rlMesh.position.y = -0.10;
  const rsMesh = new THREE.Mesh(shoeGeo, shoeMat); rsMesh.scale.set(0.95, 0.65, 1.35); rsMesh.position.set(0, -0.21, 0.025);
  rightLeg.add(rlMesh, rsMesh);
  rightLeg.position.set(0.075, 0.25, 0);
  group.add(leftLeg, rightLeg);

  group.userData = {
    leftArm, rightArm, leftLeg, rightLeg, head,
    isWaving: false, waveTimer: 0,
    walkCycle: 0
  };

  return group;
}

// 建立低多邊形動物
function createAnimalMesh(type) {
  const group = new THREE.Group();
  
  if (type === 'squirrel') { // 松鼠
    const mat = new THREE.MeshLambertMaterial({ color: 0xb5651d });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), mat);
    body.scale.set(0.8, 1.2, 1);
    body.position.y = 0.16;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), mat);
    head.position.set(0, 0.3, 0.08);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.28, 5), mat);
    tail.rotation.x = -0.8;
    tail.position.set(0, 0.22, -0.14);
    group.add(body, head, tail);
  } else if (type === 'rabbit') { // 兔子
    const mat = new THREE.MeshLambertMaterial({ color: 0xf5f5f5 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), mat);
    body.position.y = 0.15;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), mat);
    head.position.set(0, 0.28, 0.08);
    const earGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.18, 4);
    const ear1 = new THREE.Mesh(earGeo, mat);
    ear1.position.set(-0.04, 0.44, 0.06);
    const ear2 = new THREE.Mesh(earGeo, mat);
    ear2.position.set(0.04, 0.44, 0.06);
    group.add(body, head, ear1, ear2);
  } else if (type === 'duck') { // 鴨子
    const yellowMat = new THREE.MeshLambertMaterial({ color: 0xffd700 });
    const orangeMat = new THREE.MeshLambertMaterial({ color: 0xff8c00 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), yellowMat);
    body.scale.set(1, 0.8, 1.3);
    body.position.y = 0.15;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), yellowMat);
    head.position.set(0, 0.28, 0.12);
    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.08), orangeMat);
    beak.position.set(0, 0.28, 0.2);
    group.add(body, head, beak);
  } else if (type === 'butterfly') { // 蝴蝶
    const mat = new THREE.MeshLambertMaterial({ color: 0xff69b4, side: THREE.DoubleSide });
    const wingGeo = new THREE.PlaneGeometry(0.18, 0.14);
    const leftWing = new THREE.Mesh(wingGeo, mat);
    leftWing.position.set(-0.09, 0, 0);
    const rightWing = new THREE.Mesh(wingGeo, mat);
    rightWing.position.set(0.09, 0, 0);
    group.add(leftWing, rightWing);
    group.userData.leftWing = leftWing;
    group.userData.rightWing = rightWing;
  } else if (type === 'cat') { // 貓咪
    const mat = new THREE.MeshLambertMaterial({ color: 0xe67e22 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 6), mat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.16;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), mat);
    head.position.set(0, 0.25, 0.16);
    const earGeo = new THREE.TetrahedronGeometry(0.05);
    const ear1 = new THREE.Mesh(earGeo, mat);
    ear1.position.set(-0.06, 0.35, 0.16);
    const ear2 = new THREE.Mesh(earGeo, mat);
    ear2.position.set(0.06, 0.35, 0.16);
    group.add(body, head, ear1, ear2);
  } else if (type === 'hedgehog') { // 刺蝟
    const brownMat = new THREE.MeshLambertMaterial({ color: 0x5c4033 });
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xdeb887 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), brownMat);
    body.scale.set(1, 0.8, 1.2);
    body.position.y = 0.12;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 5), skinMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.1, 0.16);
    group.add(body, nose);
  } else if (type === 'penguin') { // 企鵝
    const blackMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.35, 6), blackMat);
    body.position.y = 0.2;
    const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.3, 6), whiteMat);
    belly.position.set(0, 0.19, 0.05);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), blackMat);
    head.position.set(0, 0.42, 0);
    group.add(body, belly, head);
  } else if (type === 'whale') { // 鯨魚
    const blueMat = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), blueMat);
    body.scale.set(0.9, 0.7, 2.0);
    body.position.y = 0;
    const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), blueMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.set(0, 0.1, -1.1);
    group.add(body, tail);
  } else if (type === 'seal') { // 海豹
    const grayMat = new THREE.MeshLambertMaterial({ color: 0x8899aa });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 7, 6), grayMat);
    body.scale.set(0.8, 0.7, 1.6);
    body.position.y = 0.14;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), grayMat);
    head.position.set(0, 0.22, 0.3);
    group.add(body, head);
  }

  group.castShadow = true;
  return group;
}

// 建立低多邊形雲
function createCloudMesh() {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
  const count = 4 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++) {
    const r = 0.8 + Math.random() * 0.7;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 5), mat);
    puff.position.set(
      (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 0.5,
      (Math.random() - 0.5) * 1.5
    );
    group.add(puff);
  }
  return group;
}

// 建立低多邊形鳥
function createBirdMesh() {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0x334455, side: THREE.DoubleSide });
  const wingGeo = new THREE.PlaneGeometry(0.25, 0.08);
  const leftWing = new THREE.Mesh(wingGeo, mat);
  leftWing.position.set(-0.12, 0, 0);
  const rightWing = new THREE.Mesh(wingGeo, mat);
  rightWing.position.set(0.12, 0, 0);
  group.add(leftWing, rightWing);
  group.userData = { leftWing, rightWing };
  return group;
}

// 建立低多邊形帆船
function createBoatMesh() {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x8b5a2b });
  const sailMat = new THREE.MeshLambertMaterial({ color: 0xfff8ee, side: THREE.DoubleSide });
  
  // 船體
  const hull = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 4), woodMat);
  hull.rotation.x = Math.PI / 2;
  hull.scale.set(0.7, 1, 0.4);
  hull.position.y = 0.1;
  
  // 桅杆與帆
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 4), woodMat);
  mast.position.set(0, 0.7, 0);
  
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), sailMat);
  sail.position.set(0.35, 0.7, 0);
  sail.rotation.y = 0.3;
  
  group.add(hull, mast, sail);
  return group;
}

export function init(pScene, pCamera, pRenderer, pContentData) {
  scene = pScene;
  camera = pCamera;
  renderer = pRenderer;
  contentData = pContentData;
  loadBackpack();

  const islands = [
    { id: 'center',    x: -2.0,  y: 2.33, z: 1.5,   r: 5.2 },
    { id: 'island-01', x: 18.0,  y: 2.08, z: -11.5, r: 3.5 },
    { id: 'island-02', x: 24.5,  y: 1.93, z: 3.5,   r: 3.5 },
    { id: 'island-03', x: 16.0,  y: 2.13, z: 16.5,  r: 3.4 },
    { id: 'island-04', x: -12.5, y: 2.83, z: -18.5, r: 3.3 },
    { id: 'island-05', x: 3.5,   y: 3.03, z: -22.0, r: 3.3 },
    { id: 'island-06', x: -24.5, y: 2.28, z: -8.5,  r: 3.4 },
    { id: 'island-07', x: -22.5, y: 1.83, z: 5.5,   r: 3.2 },
    { id: 'island-08', x: -4.0,  y: 2.03, z: 17.5,  r: 3.3 },
    { id: 'island-09', x: 6.5,   y: 2.18, z: 21.0,  r: 3.3 },
    { id: 'island-10', x: -16.5, y: 1.93, z: 18.5,  r: 3.4 }
  ];

  // 1. 生成各島居民（涵蓋全部 10 座主題島與中央島，配備專屬三視圖造型與 32 秒語音音色）
  const residentConfigs = [
    { id: 'r01-1', island: 'island-01', name: 'Marco',    role: '寰宇管理學長',     archetype: 'marco',   voice: 'warm',   cloth: 0x1e5347, pants: 0xc9baa0 },
    { id: 'r01-2', island: 'island-01', name: 'Bella',    role: '行銷模組同學',     hairStyle: 'bob',     voice: 'bright', cloth: 0xb55d2b, scarfColor: 0xf0e4d0 },
    { id: 'r02-1', island: 'island-02', name: 'Lyra',     role: '寰宇外語教育學姊', hairStyle: 'ponytail',voice: 'gentle', cloth: 0x2d6491, glasses: true, scarfColor: 0xe6b85c },
    { id: 'r02-2', island: 'island-02', name: 'Kai',      role: '雙語教學助教',     hairStyle: 'short',   voice: 'quirky', cloth: 0x61527d, scarfColor: 0xdce6ee },
    { id: 'r03-1', island: 'island-03', name: 'Pixel',    role: '智慧媒體創作者',   archetype: 'pixel',   voice: 'chirpy', cloth: 0xc9943e, pants: 0x33383e },
    { id: 'r03-2', island: 'island-03', name: 'Nova',     role: '數據視覺化同學',   hairStyle: 'bob',     voice: 'quirky', cloth: 0x326e5c, glasses: true },
    { id: 'r04-1', island: 'island-04', name: 'Claire',   role: 'GMBA 研究生',     hairStyle: 'ponytail',voice: 'deep',   cloth: 0x274363, scarfColor: 0xc99346 },
    { id: 'r05-1', island: 'island-05', name: 'Iris',     role: 'GMET 碩士研究員',  archetype: 'iris',    voice: 'gentle', cloth: 0x45688a, pants: 0x2d3844 },
    { id: 'r06-1', island: 'island-06', name: 'Leo',      role: '411 遊留學領航員', archetype: 'leo',     voice: 'deep',   cloth: 0x214a46, pants: 0x2e3b48 },
    { id: 'r07-1', island: 'island-07', name: 'Mia',      role: '國際志工隊長',     hairStyle: 'beanie',  voice: 'chirpy', cloth: 0x8f5638, scarfColor: 0x2e6b58 },
    { id: 'r08-1', island: 'island-08', name: 'Ethan',    role: '英語角外師助教',   hairStyle: 'short',   voice: 'deep',   cloth: 0x1e5f53, glasses: true, scarfColor: 0xd4a450 },
    { id: 'r09-1', island: 'island-09', name: 'Nova-Bot', role: '智慧教室 AI 助教', archetype: 'novabot', voice: 'robot',  cloth: 0xf7f4ec },
    { id: 'r10-1', island: 'island-10', name: 'Hana',     role: '高中生解惑學姊',   archetype: 'hana',    voice: 'bright', cloth: 0xb85e36, pants: 0x2c4a6b },
    { id: 'r-center-1', island: 'center', name: 'Ray',    role: '方濟樓校園導覽員', hairStyle: 'short',   voice: 'warm',   cloth: 0x24564b, scarfColor: 0xd99b43 },
    { id: 'r-center-2', island: 'center', name: 'Tom',    role: '廣場市集管理員',   hairStyle: 'beanie',  voice: 'quirky', cloth: 0xa66332, scarfColor: 0xf5ebd6 }
  ];

  residentConfigs.forEach(cfg => {
    const island = islands.find(isl => isl.id === cfg.island) || islands[0];
    const angle = Math.random() * Math.PI * 2;
    const dist = 2.0 + Math.random() * (island.r - 2.3);
    const mesh = createCharacterMesh(cfg);
    mesh.scale.setScalar(1.32);
    mesh.position.set(island.x + Math.cos(angle) * dist, island.y || 1.88, island.z + Math.sin(angle) * dist);
    const slug = (cfg.archetype || cfg.name || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
    tryAttachUnityGLB(mesh, slug, 1.22);
    
    mesh.userData.info = cfg;
    mesh.userData.island = island;
    mesh.userData.target = mesh.position.clone();
    mesh.userData.speed = 0.72 + Math.random() * 0.35;
    mesh.userData.pauseTimer = Math.random() * 2;
    mesh.userData.homePos = mesh.position.clone();
    
    scene.add(mesh);
    residents.push(mesh);
  });

  // 2. 送貨員 (在中央島與其他島之間沿橋穿梭)
  ['island-01', 'island-02'].forEach((targetIslandId, idx) => {
    const mesh = createCharacterMesh({ cloth: 0x4f687a, hat: 0xc2934b });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), new THREE.MeshLambertMaterial({ color: 0xb5895a }));
    box.position.set(0, 0.45, 0.25);
    mesh.add(box);
    mesh.userData.box = box;
    mesh.userData.isDelivery = true;
    mesh.userData.targetIslandId = targetIslandId;
    mesh.userData.progress = idx * 0.5;
    mesh.userData.forward = true;
    mesh.position.set(0, 0.52, 0);
    scene.add(mesh);
    deliveryPeople.push(mesh);
  });

  // 3. 動物生成（分散在各主題子島，鼓勵新生尋寶集章）
  const animalList = [
    { type: 'squirrel', islandId: 'island-01' },
    { type: 'rabbit', islandId: 'island-02' },
    { type: 'duck', islandId: 'island-06' },
    { type: 'butterfly', islandId: 'island-03' },
    { type: 'cat', islandId: 'center' },
    { type: 'hedgehog', islandId: 'island-07' },
    { type: 'penguin', islandId: 'island-04' },
    { type: 'whale', isSea: true },
    { type: 'seal', islandId: 'island-10' }
  ];

  animalList.forEach(a => {
    const mesh = createAnimalMesh(a.type);
    mesh.userData.type = a.type;
    mesh.userData.phase = Math.random() * Math.PI * 2;
    mesh.userData.walkCycle = 0;
    mesh.userData.pauseTimer = Math.random() * 2.5;
    if (a.isSea) {
      mesh.position.set(10, -0.1, -22);
      mesh.userData.angle = 0;
    } else {
      const isl = islands.find(i => i.id === a.islandId) || islands[0];
      const ang = Math.random() * Math.PI * 2;
      const d = (a.type === 'penguin' || a.type === 'duck' || a.type === 'seal') ? (isl.r - 0.65) : (1.8 + Math.random() * 1.2);
      mesh.position.set(isl.x + Math.cos(ang) * d, isl.y || 1.88, isl.z + Math.sin(ang) * d);
      mesh.userData.baseY = isl.y || 1.88;
      mesh.userData.island = isl;
      mesh.userData.target = mesh.position.clone();
      mesh.userData.speed = a.type === 'squirrel' ? 1.05 : (a.type === 'rabbit' ? 0.95 : (a.type === 'cat' ? 0.72 : 0.45));
    }
    tryAttachAnimalGLB(mesh, a.type);
    scene.add(mesh);
    animals.push(mesh);
  });

  // 4. 天空雲朵（遠離鏡頭與島嶼中央，圍繞遠山外圈優雅漂浮）
  for (let i = 0; i < 10; i++) {
    const cloud = createCloudMesh();
    const ang = (i / 10) * Math.PI * 2;
    const rad = 58 + Math.random() * 20;
    cloud.scale.set(1.25, 0.55, 1.0);
    cloud.position.set(Math.cos(ang) * rad, 24 + Math.random() * 9, Math.sin(ang) * rad);
    cloud.userData.ang = ang;
    cloud.userData.rad = rad;
    cloud.userData.speed = 0.015 + Math.random() * 0.01;
    scene.add(cloud);
    clouds.push(cloud);
  }

  // 5. 鳥群 (2群，每群5隻)
  for (let g = 0; g < 2; g++) {
    const birdGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const bird = createBirdMesh();
      const offset = (i === 0) ? [0, 0, 0] : (i % 2 === 1) ? [-(i*0.4), 0, -(i*0.3)] : [(i*0.4), 0, -(i*0.3)];
      bird.position.set(offset[0], offset[1], offset[2]);
      birdGroup.add(bird);
    }
    birdGroup.position.set(0, 14 + g * 3.5, 0);
    birdGroup.userData.angle = g * Math.PI;
    birdGroup.userData.radius = 28 + g * 6;
    scene.add(birdGroup);
    birds.push(birdGroup);
  }

  // 6. 帆船 (外海航行)
  for (let i = 0; i < 2; i++) {
    const boat = createBoatMesh();
    boat.userData.angle = i * Math.PI;
    boat.userData.radius = 25 + i * 5;
    boat.userData.speed = 0.04 + i * 0.015;
    scene.add(boat);
    boats.push(boat);
  }

  // 7. 海岸可撿貝殼
  islands.forEach(isl => {
    const shellGeo = new THREE.SphereGeometry(0.14, 6, 5);
    const shellMat = new THREE.MeshLambertMaterial({ color: 0xf4dec0 });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    shell.scale.set(1.2, 0.55, 1.0);
    const ang = Math.random() * Math.PI * 2;
    shell.position.set(isl.x + Math.cos(ang) * (isl.r - 0.5), (isl.y || 1.88) + 0.04, isl.z + Math.sin(ang) * (isl.r - 0.5));
    shell.userData.isShell = true;
    shell.userData.respawnTimer = 0;
    scene.add(shell);
    shells.push(shell);
  });

  // 8. 螢火蟲 (圓形柔光貼圖，夜晚顯示)
  const ffCanvas = document.createElement('canvas');
  ffCanvas.width = ffCanvas.height = 32;
  const fctx = ffCanvas.getContext('2d');
  const fg = fctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  fg.addColorStop(0, 'rgba(255, 240, 150, 1)');
  fg.addColorStop(0.5, 'rgba(190, 235, 110, 0.5)');
  fg.addColorStop(1, 'rgba(190, 235, 110, 0)');
  fctx.fillStyle = fg;
  fctx.fillRect(0, 0, 32, 32);
  const ffTex = new THREE.CanvasTexture(ffCanvas);

  const fireflyGeo = new THREE.BufferGeometry();
  const fireflyCount = 28;
  const positions = new Float32Array(fireflyCount * 3);
  for (let i = 0; i < fireflyCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 34;
    positions[i * 3 + 1] = 2.1 + Math.random() * 2.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 26;
  }
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const fireflyMat = new THREE.PointsMaterial({
    map: ffTex,
    color: 0xf4ffaa,
    size: 0.45,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const fireflyPoints = new THREE.Points(fireflyGeo, fireflyMat);
  scene.add(fireflyPoints);
  fireflies.push(fireflyPoints);
}

// 每幀動態更新
export function tick(dt, timeMode, hour) {
  if (isReducedMotion) return;

  const isNight = timeMode === 'night' || (timeMode === 'realtime' && (hour >= 19 || hour < 5));

  const nowSec = performance.now() * 0.001;
  const damp = Math.min(1, dt * 8);

  // 1. 居民自然動作（流暢轉向、步態節奏、身體微擺、呼吸感、互動揮手點頭）
  residents.forEach((res, rIdx) => {
    const ud = res.userData;
    const phase = rIdx * 1.37;
    const baseY = ud.island.y || 1.88;
    const br = ud.bodyRoot;
    const brBaseY = ud.bodyBaseY ?? 0;

    // 互動揮手＋親切點頭＋輕快跳躍
    if (ud.isWaving) {
      ud.waveTimer -= dt;
      if (ud.waveTargetYaw != null) {
        res.rotation.y = angleLerp(res.rotation.y, ud.waveTargetYaw, dt * 8);
      }
      if (ud.rightArm) {
        ud.rightArm.rotation.x += (0 - ud.rightArm.rotation.x) * damp;
        ud.rightArm.rotation.z = 2.15 + Math.sin(nowSec * 12) * 0.42;
      }
      if (ud.leftArm) {
        ud.leftArm.rotation.x += (0 - ud.leftArm.rotation.x) * damp;
        ud.leftArm.rotation.z += (0.12 - ud.leftArm.rotation.z) * damp;
      }
      if (ud.leftLeg) ud.leftLeg.rotation.x *= (1 - damp);
      if (ud.rightLeg) ud.rightLeg.rotation.x *= (1 - damp);
      if (ud.head) {
        ud.head.rotation.z = Math.sin(nowSec * 6.5) * 0.14;
        ud.head.rotation.x = Math.sin(nowSec * 9.0) * 0.07;
        ud.head.rotation.y *= (1 - damp);
      }
      if (br) {
        br.position.y = brBaseY + Math.abs(Math.sin(nowSec * 7.5)) * 0.06;
        br.rotation.z = Math.sin(nowSec * 6.5) * 0.04;
      }
      res.position.y = baseY + Math.abs(Math.sin(nowSec * 7.5)) * 0.09;
      if (ud.waveTimer <= 0) {
        ud.isWaving = false;
        if (ud.rightArm) ud.rightArm.rotation.z = 0;
        if (ud.head) { ud.head.rotation.z = 0; ud.head.rotation.x = 0; }
        if (br) { br.position.y = brBaseY; br.rotation.z = 0; }
        res.position.y = baseY;
      }
      return;
    }

    // Nova-Bot 輕盈懸浮呼吸感
    if (ud.isHoverBot) {
      res.position.y = baseY + 0.08 + Math.sin(nowSec * 3.4 + phase) * 0.055;
    }

    // 駐足待命：自然呼吸、放鬆微擺、好奇左右張望
    if (ud.pauseTimer > 0) {
      ud.pauseTimer -= dt;
      const breath = Math.sin(nowSec * 2.3 + phase);
      if (ud.leftLeg) ud.leftLeg.rotation.x += (0 - ud.leftLeg.rotation.x) * damp;
      if (ud.rightLeg) ud.rightLeg.rotation.x += (0 - ud.rightLeg.rotation.x) * damp;
      if (ud.leftArm) {
        ud.leftArm.rotation.x += (0 - ud.leftArm.rotation.x) * damp;
        ud.leftArm.rotation.z += (0.05 + breath * 0.035 - ud.leftArm.rotation.z) * damp;
      }
      if (ud.rightArm) {
        ud.rightArm.rotation.x += (0 - ud.rightArm.rotation.x) * damp;
        ud.rightArm.rotation.z += (-0.05 - breath * 0.035 - ud.rightArm.rotation.z) * damp;
      }
      if (br) {
        br.position.y += (brBaseY + breath * 0.01 - br.position.y) * damp;
        br.scale.y = 1 + breath * 0.016;
        br.rotation.z *= (1 - damp);
        br.rotation.y *= (1 - damp);
      }
      if (ud.head) {
        ud.head.rotation.y = Math.sin(nowSec * 0.95 + phase) * 0.30;
        ud.head.rotation.z = Math.sin(nowSec * 0.65 + phase) * 0.07;
        ud.head.rotation.x = Math.sin(nowSec * 1.4 + phase) * 0.04;
      }
      return;
    }

    // 走向目標路點（平滑轉向＋自然跨步與軀幹聯動）
    const dist = res.position.distanceTo(ud.target);
    if (dist < 0.22) {
      ud.pauseTimer = 1.8 + Math.random() * 3.2;
      const isl = ud.island;
      const a = Math.random() * Math.PI * 2;
      const d = 1.0 + Math.random() * (isl.r - 2.0);
      ud.target.set(isl.x + Math.cos(a) * d, baseY, isl.z + Math.sin(a) * d);
    } else {
      const dir = ud.target.clone().sub(res.position).normalize();
      res.position.addScaledVector(dir, ud.speed * dt);
      const targetYaw = Math.atan2(dir.x, dir.z);
      res.rotation.y = angleLerp(res.rotation.y, targetYaw, dt * 6.5);

      ud.walkCycle += dt * (6.8 + ud.speed * 2.6);
      const s = Math.sin(ud.walkCycle);
      const bounce = Math.abs(s);
      if (ud.leftLeg) ud.leftLeg.rotation.x = s * 0.56;
      if (ud.rightLeg) ud.rightLeg.rotation.x = -s * 0.56;
      if (ud.leftArm) {
        ud.leftArm.rotation.x = -s * 0.46;
        ud.leftArm.rotation.z = 0.08 + Math.abs(s) * 0.05;
      }
      if (ud.rightArm) {
        ud.rightArm.rotation.x = s * 0.46;
        ud.rightArm.rotation.z = -0.08 - Math.abs(s) * 0.05;
      }
      if (br) {
        br.position.y = brBaseY + bounce * 0.042;
        br.scale.y = 1 + (1 - bounce) * 0.02;
        br.rotation.z = s * 0.045;
        br.rotation.y = s * 0.055;
      }
      if (ud.head) {
        ud.head.rotation.y *= (1 - damp);
        ud.head.rotation.z = -s * 0.035;
        ud.head.rotation.x = bounce * 0.045;
      }
    }
  });

  // 2. 送貨員往返橋梁
  deliveryPeople.forEach(dp => {
    const ud = dp.userData;
    const islTargets = {
      'island-01': new THREE.Vector3(18.0, 0.72, -11.5),
      'island-02': new THREE.Vector3(-12.5, 1.15, -18.5)
    };
    const target = islTargets[ud.targetIslandId] || new THREE.Vector3(-2.0, 0.85, 1.5);
    const center = new THREE.Vector3(-2.0, 0.85, 1.5);

    ud.progress += (ud.forward ? 1 : -1) * dt * 0.08;
    if (ud.progress >= 1.0) {
      ud.progress = 1.0;
      ud.forward = false;
      if (ud.box) ud.box.visible = false; // 交貨後空手
    } else if (ud.progress <= 0) {
      ud.progress = 0;
      ud.forward = true;
      if (ud.box) ud.box.visible = true; // 裝新貨物
    }

    dp.position.lerpVectors(center, target, ud.progress);
    const dir = ud.forward ? target.clone().sub(center) : center.clone().sub(target);
    dp.rotation.y = Math.atan2(dir.x, dir.z);
  });

  // 3. 動物自然生態動態（分物種漫步、跳躍、搖尾、振翅、搖擺走、深海擺尾）
  animals.forEach(a => {
    const ud = a.userData;
    const tp = ud.type;
    const ph = ud.phase || 0;

    if (tp === 'butterfly') {
      const flap = Math.sin(nowSec * 18 + ph) * 0.88;
      if (ud.leftWing) ud.leftWing.rotation.z = flap;
      if (ud.rightWing) ud.rightWing.rotation.z = -flap;
      const isl = ud.island;
      if (isl) {
        const t2 = nowSec * 0.75 + ph;
        const nx = isl.x + Math.sin(t2) * 1.9;
        const nz = isl.z + Math.sin(t2 * 2) * 1.1;
        a.rotation.y = angleLerp(a.rotation.y, Math.atan2(nx - a.position.x, nz - a.position.z), dt * 6);
        a.position.set(nx, (ud.baseY || 2.1) + 0.85 + Math.sin(nowSec * 3.2 + ph) * 0.25, nz);
      }
      return;
    }

    if (tp === 'whale') {
      ud.angle = (ud.angle || 0) + dt * 0.11;
      const rad = 37;
      const nx = Math.cos(ud.angle) * rad;
      const nz = Math.sin(ud.angle) * rad;
      const ny = Math.sin(ud.angle * 3) * 0.36 - 0.12;
      a.position.set(nx, ny, nz);
      a.rotation.y = -ud.angle + Math.PI / 2;
      a.rotation.x = Math.cos(ud.angle * 3) * 0.14;
      if (ud.tail) ud.tail.rotation.x = Math.sin(nowSec * 3.4) * 0.34;
      if (ud.finL) ud.finL.rotation.z = Math.sin(nowSec * 2.2) * 0.16;
      if (ud.finR) ud.finR.rotation.z = -Math.sin(nowSec * 2.2) * 0.16;
      return;
    }

    if (tp === 'seal') {
      a.position.y = (ud.baseY || 1.93) + Math.sin(nowSec * 2.2 + ph) * 0.02;
      if (ud.head) {
        ud.head.rotation.y = Math.sin(nowSec * 1.3 + ph) * 0.35;
        ud.head.rotation.x = Math.sin(nowSec * 2.6 + ph) * 0.10;
      }
      if (ud.finL) ud.finL.rotation.z = Math.abs(Math.sin(nowSec * 4.5 + ph)) * 0.38;
      if (ud.finR) ud.finR.rotation.z = -Math.abs(Math.sin(nowSec * 4.5 + ph)) * 0.38;
      if (ud.tail) ud.tail.rotation.y = Math.sin(nowSec * 3.0 + ph) * 0.22;
      return;
    }

    // 陸地動物（松鼠、兔子、鴨子、校貓、刺蝟、企鵝）在各自小島悠閒漫步＋自然微動作
    const baseY = ud.baseY || 1.88;
    const isl = ud.island;
    if (ud.pauseTimer > 0) {
      ud.pauseTimer -= dt;
      a.position.y += (baseY - a.position.y) * damp;
      if (ud.bodyRoot) {
        ud.bodyRoot.rotation.z *= (1 - damp);
        ud.bodyRoot.scale.y = 1 + Math.sin(nowSec * 2.8 + ph) * 0.025;
      }
      if (ud.head) {
        ud.head.rotation.y = Math.sin(nowSec * 1.4 + ph) * 0.35;
        ud.head.rotation.x = tp === 'hedgehog' ? Math.sin(nowSec * 6.5) * 0.10 : Math.sin(nowSec * 2.0 + ph) * 0.06;
      }
      if (ud.tail) {
        if (tp === 'cat') ud.tail.rotation.z = Math.sin(nowSec * 3.2 + ph) * 0.38;
        else if (tp === 'squirrel') ud.tail.rotation.x = Math.sin(nowSec * 4.5 + ph) * 0.20;
      }
      if (ud.earL && ud.earR) {
        ud.earL.rotation.z = Math.sin(nowSec * 3.5 + ph) * 0.14;
        ud.earR.rotation.z = -Math.sin(nowSec * 3.5 + ph + 0.5) * 0.14;
      }
      if (ud.leftWing && ud.rightWing) {
        const w = Math.sin(nowSec * 4.2 + ph) * 0.18;
        ud.leftWing.rotation.z = w;
        ud.rightWing.rotation.z = -w;
      }
    } else if (isl && ud.target) {
      const dist = a.position.distanceTo(ud.target);
      if (dist < 0.18) {
        ud.pauseTimer = 1.6 + Math.random() * 2.8;
        const ang = Math.random() * Math.PI * 2;
        const rMax = Math.max(0.9, isl.r - 1.15);
        const rad = 0.7 + Math.random() * rMax;
        ud.target.set(isl.x + Math.cos(ang) * rad, baseY, isl.z + Math.sin(ang) * rad);
      } else {
        const dir = ud.target.clone().sub(a.position).normalize();
        a.position.addScaledVector(dir, (ud.speed || 0.6) * dt);
        a.rotation.y = angleLerp(a.rotation.y, Math.atan2(dir.x, dir.z), dt * 6);
        ud.walkCycle = (ud.walkCycle || 0) + dt * (tp === 'rabbit' || tp === 'squirrel' ? 11 : 8.5);
        const s = Math.sin(ud.walkCycle);
        if (tp === 'rabbit' || tp === 'squirrel') {
          a.position.y = baseY + Math.abs(s) * (tp === 'rabbit' ? 0.16 : 0.11);
          if (ud.tail) ud.tail.rotation.x = s * 0.28;
          if (ud.earL && ud.earR) {
            ud.earL.rotation.x = -Math.abs(s) * 0.25;
            ud.earR.rotation.x = -Math.abs(s) * 0.25;
          }
        } else if (tp === 'penguin' || tp === 'duck') {
          a.position.y = baseY + Math.abs(s) * 0.04;
          if (ud.bodyRoot) ud.bodyRoot.rotation.z = s * 0.16;
          if (ud.leftWing && ud.rightWing) {
            ud.leftWing.rotation.z = 0.25 + Math.abs(s) * 0.35;
            ud.rightWing.rotation.z = -0.25 - Math.abs(s) * 0.35;
          }
        } else if (tp === 'cat') {
          a.position.y = baseY + Math.abs(s) * 0.035;
          if (ud.leftLeg) ud.leftLeg.rotation.x = s * 0.48;
          if (ud.rightLeg) ud.rightLeg.rotation.x = -s * 0.48;
          if (ud.legBL) ud.legBL.rotation.x = -s * 0.48;
          if (ud.legBR) ud.legBR.rotation.x = s * 0.48;
          if (ud.tail) ud.tail.rotation.z = Math.sin(nowSec * 4.5 + ph) * 0.42;
        } else {
          a.position.y = baseY + Math.abs(s) * 0.035;
          if (ud.bodyRoot) ud.bodyRoot.rotation.z = s * 0.10;
        }
      }
    }
  });

  // 4. 雲朵飄移
  clouds.forEach(c => {
    c.userData.ang += dt * c.userData.speed * 0.2;
    c.position.x = Math.cos(c.userData.ang) * c.userData.rad;
    c.position.z = Math.sin(c.userData.ang) * c.userData.rad;
  });

  // 5. 鳥群飛翔
  birds.forEach(bg => {
    if (isNight) {
      bg.visible = false;
    } else {
      bg.visible = true;
      bg.userData.angle += dt * 0.12;
      bg.position.x = Math.cos(bg.userData.angle) * bg.userData.radius;
      bg.position.z = Math.sin(bg.userData.angle) * bg.userData.radius;
      bg.rotation.y = -bg.userData.angle + Math.PI / 2;
      bg.children.forEach(b => {
        if (b.userData.leftWing) {
          const flap = Math.sin(Date.now() * 0.012) * 0.6;
          b.userData.leftWing.rotation.z = flap;
          b.userData.rightWing.rotation.z = -flap;
        }
      });
    }
  });

  // 6. 帆船航行
  boats.forEach(b => {
    b.userData.angle += dt * b.userData.speed * 0.3;
    b.position.x = Math.cos(b.userData.angle) * b.userData.radius;
    b.position.z = Math.sin(b.userData.angle) * b.userData.radius;
    b.rotation.y = -b.userData.angle + Math.PI / 2;
    b.rotation.z = Math.sin(Date.now() * 0.003) * 0.05; // 隨浪搖擺
  });

  // 7. 螢火蟲
  fireflies.forEach(f => {
    f.material.opacity = isNight ? 0.85 : 0;
    if (isNight) {
      const pos = f.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] += Math.sin(Date.now() * 0.002 + i) * 0.005;
      }
      f.geometry.attributes.position.needsUpdate = true;
    }
  });

  // 8. 貝殼重生倒數
  shells.forEach(s => {
    if (!s.visible) {
      s.userData.respawnTimer -= dt;
      if (s.userData.respawnTimer <= 0) {
        s.visible = true;
      }
    }
  });
}

// 點擊檢查 (射線檢測居民、動物與貝殼)
export function checkClick(raycaster) {
  // 檢測貝殼
  const shellHits = raycaster.intersectObjects(shells.filter(s => s.visible));
  if (shellHits.length > 0) {
    const s = shellHits[0].object;
    s.visible = false;
    s.userData.respawnTimer = 20; // 20秒重生
    backpack['🐚'] = (backpack['🐚'] || 0) + 1;
    saveBackpack();
    showToast('拾獲 1 顆貝殼，背包目前共有 ' + backpack['🐚'] + ' 顆');
    return { type: 'shell' };
  }

  // 檢測居民
  const resHits = raycaster.intersectObjects(residents, true);
  if (resHits.length > 0) {
    let target = resHits[0].object;
    while (target.parent && !target.userData.info) {
      target = target.parent;
    }
    if (target.userData.info) {
      target.userData.isWaving = true;
      target.userData.waveTimer = 2.6;
      if (camera) {
        const dx = camera.position.x - target.position.x;
        const dz = camera.position.z - target.position.z;
        target.userData.waveTargetYaw = Math.atan2(dx, dz);
      }
      if (residentClickCallback) residentClickCallback(target.userData.info, target.position);
      return { type: 'resident', info: target.userData.info };
    }
  }

  // 檢測動物
  const animalHits = raycaster.intersectObjects(animals, true);
  if (animalHits.length > 0) {
    let target = animalHits[0].object;
    while (target.parent && !target.userData.type) {
      target = target.parent;
    }
    if (target.userData.type) {
      if (animalClickCallback) animalClickCallback(target.userData.type);
      return { type: 'animal', animal: target.userData.type };
    }
  }

  return null;
}

export function onResidentClick(cb) { residentClickCallback = cb; }
export function onAnimalClick(cb) { animalClickCallback = cb; }

export function getBackpack() { return { ...backpack }; }

export function clearBackpack() {
  backpack = { '🐚': 3 };
  saveBackpack();
  return { ...backpack };
}

export function executeTrade(giveItem, receiveItem) {
  if ((backpack[giveItem] || 0) < 1) return { success: false, reason: '物品不足' };
  backpack[giveItem] = (backpack[giveItem] || 0) - 1;
  backpack[receiveItem] = (backpack[receiveItem] || 0) + 1;
  saveBackpack();
  return { success: true, backpack: { ...backpack } };
}

export function setQuality(high) {
  isLowQuality = !high;
  // 低畫質減少物件
  clouds.forEach((c, idx) => c.visible = high || idx < 4);
}

export function setReducedMotion(val) {
  isReducedMotion = !!val;
}

function showToast(msg) {
  let toast = document.getElementById('living-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'living-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = 'show';
  setTimeout(() => { toast.className = ''; }, 2600);
}
