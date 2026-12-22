/**
 * living.js — 生活感模式模組
 * 居民散步、對話、交易、小動物、雲鳥帆船、日夜燈光
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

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

// 建立低多邊形小人幾何與模型
function createCharacterMesh(colors = {}) {
  const group = new THREE.Group();
  
  const skinMat = new THREE.MeshLambertMaterial({ color: colors.skin || 0xf5c5a0 });
  const clothMat = new THREE.MeshLambertMaterial({ color: colors.cloth || 0x2f7a6b });
  const hatMat = new THREE.MeshLambertMaterial({ color: colors.hat || 0xd9792f });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x333333 });

  // 頭部
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), skinMat);
  head.position.y = 0.72;
  head.castShadow = true;
  group.add(head);

  // 眼睛
  const eyeGeo = new THREE.SphereGeometry(0.025, 4, 4);
  const leftEye = new THREE.Mesh(eyeGeo, darkMat);
  leftEye.position.set(-0.06, 0.74, 0.16);
  const rightEye = new THREE.Mesh(eyeGeo, darkMat);
  rightEye.position.set(0.06, 0.74, 0.16);
  group.add(leftEye, rightEye);

  // 帽子/頭髮
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.12, 8), hatMat);
  hat.position.y = 0.86;
  group.add(hat);

  // 身體
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.35, 8), clothMat);
  body.position.y = 0.42;
  body.castShadow = true;
  group.add(body);

  // 手臂
  const armGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.25, 6);
  const leftArm = new THREE.Group();
  const leftArmMesh = new THREE.Mesh(armGeo, clothMat);
  leftArmMesh.position.y = -0.1;
  leftArm.add(leftArmMesh);
  leftArm.position.set(-0.2, 0.55, 0);

  const rightArm = new THREE.Group();
  const rightArmMesh = new THREE.Mesh(armGeo, clothMat);
  rightArmMesh.position.y = -0.1;
  rightArm.add(rightArmMesh);
  rightArm.position.set(0.2, 0.55, 0);
  group.add(leftArm, rightArm);

  // 雙腿
  const legGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.26, 6);
  const leftLeg = new THREE.Group();
  const leftLegMesh = new THREE.Mesh(legGeo, darkMat);
  leftLegMesh.position.y = -0.12;
  leftLeg.add(leftLegMesh);
  leftLeg.position.set(-0.08, 0.25, 0);

  const rightLeg = new THREE.Group();
  const rightLegMesh = new THREE.Mesh(legGeo, darkMat);
  rightLegMesh.position.y = -0.12;
  rightLeg.add(rightLegMesh);
  rightLeg.position.set(0.08, 0.25, 0);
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

  // 1. 生成各島居民（涵蓋全部 10 座主題島與中央島）
  const residentConfigs = [
    { id: 'r01-1', island: 'island-01', name: 'Marco', role: '管理學程學生', cloth: 0x1e5f53 },
    { id: 'r01-2', island: 'island-01', name: 'Bella', role: '行銷模組學生', cloth: 0xb55d2b },
    { id: 'r02-1', island: 'island-02', name: 'Lyra', role: '外語教育學生', cloth: 0x2d6491 },
    { id: 'r02-2', island: 'island-02', name: 'Kai', role: '雙語教學助教', cloth: 0x6d5687 },
    { id: 'r03-1', island: 'island-03', name: 'Pixel', role: '新媒體學生', cloth: 0x9c453c },
    { id: 'r03-2', island: 'island-03', name: 'Nova', role: '數據視覺化學生', cloth: 0x32755b },
    { id: 'r04-1', island: 'island-04', name: 'Claire', role: 'GMBA 研究生', cloth: 0x274363 },
    { id: 'r05-1', island: 'island-05', name: 'Iris', role: 'GMET 研究生', cloth: 0x3b5d85 },
    { id: 'r06-1', island: 'island-06', name: 'Leo', role: '411 交換大使', cloth: 0xb55d2b },
    { id: 'r07-1', island: 'island-07', name: 'Mia', role: '國際志工隊長', cloth: 0x7c5a3c },
    { id: 'r08-1', island: 'island-08', name: 'Ethan', role: '英語角助教', cloth: 0x1e5f53 },
    { id: 'r09-1', island: 'island-09', name: 'Nova-Bot', role: '智慧教室助理', cloth: 0x3d7b8c },
    { id: 'r10-1', island: 'island-10', name: 'Hana', role: '高中生學姊解惑員', cloth: 0x8f4b3a },
    { id: 'r-center-1', island: 'center', name: 'Ray', role: '校園導覽員', cloth: 0x2b6285 },
    { id: 'r-center-2', island: 'center', name: 'Tom', role: '廣場市集管理', cloth: 0xb57a2f }
  ];

  residentConfigs.forEach(cfg => {
    const island = islands.find(isl => isl.id === cfg.island) || islands[0];
    const angle = Math.random() * Math.PI * 2;
    const dist = 2.0 + Math.random() * (island.r - 2.3);
    const mesh = createCharacterMesh({ cloth: cfg.cloth });
    mesh.position.set(island.x + Math.cos(angle) * dist, island.y || 1.88, island.z + Math.sin(angle) * dist);
    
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
    if (a.isSea) {
      mesh.position.set(10, -0.1, -22);
      mesh.userData.angle = 0;
    } else {
      const isl = islands.find(i => i.id === a.islandId) || islands[0];
      const ang = Math.random() * Math.PI * 2;
      const d = (a.type === 'penguin' || a.type === 'duck' || a.type === 'seal') ? (isl.r - 0.55) : (2.1 + Math.random() * 1.4);
      mesh.position.set(isl.x + Math.cos(ang) * d, isl.y || 1.88, isl.z + Math.sin(ang) * d);
      mesh.userData.baseY = isl.y || 1.88;
    }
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

  // 1. 居民更新
  residents.forEach(res => {
    const ud = res.userData;
    if (ud.isWaving) {
      ud.waveTimer -= dt;
      ud.rightArm.rotation.z = Math.sin(Date.now() * 0.01) * 0.8 + 1.2;
      if (ud.waveTimer <= 0) {
        ud.isWaving = false;
        ud.rightArm.rotation.z = 0;
      }
      return;
    }

    if (ud.pauseTimer > 0) {
      ud.pauseTimer -= dt;
      ud.leftLeg.rotation.x = 0;
      ud.rightLeg.rotation.x = 0;
      ud.leftArm.rotation.x = 0;
      ud.rightArm.rotation.x = 0;
      return;
    }

    // 走向目標路點
    const dist = res.position.distanceTo(ud.target);
    if (dist < 0.2) {
      ud.pauseTimer = 1.5 + Math.random() * 3.0;
      const isl = ud.island;
      const a = Math.random() * Math.PI * 2;
      const d = 1.0 + Math.random() * (isl.r - 2.0);
      ud.target.set(isl.x + Math.cos(a) * d, isl.y || 1.88, isl.z + Math.sin(a) * d);
    } else {
      const dir = ud.target.clone().sub(res.position).normalize();
      res.position.addScaledVector(dir, ud.speed * dt);
      res.rotation.y = Math.atan2(dir.x, dir.z);

      // 手腳擺動走路
      ud.walkCycle += dt * 8;
      const swing = Math.sin(ud.walkCycle) * 0.45;
      ud.leftLeg.rotation.x = swing;
      ud.rightLeg.rotation.x = -swing;
      ud.leftArm.rotation.x = -swing;
      ud.rightArm.rotation.x = swing;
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

  // 3. 動物動態
  animals.forEach(a => {
    const t = a.userData.type;
    if (t === 'butterfly') {
      const lw = a.userData.leftWing;
      const rw = a.userData.rightWing;
      if (lw && rw) {
        const flap = Math.sin(Date.now() * 0.015) * 0.8;
        lw.rotation.y = flap;
        rw.rotation.y = -flap;
      }
      a.position.y = 2.6 + Math.sin(Date.now() * 0.003) * 0.28;
      a.rotation.y += 0.02;
    } else if (t === 'whale') {
      a.userData.angle = (a.userData.angle || 0) + dt * 0.12;
      const rad = 37;
      a.position.x = Math.cos(a.userData.angle) * rad;
      a.position.z = Math.sin(a.userData.angle) * rad;
      a.position.y = Math.sin(a.userData.angle * 3) * 0.42 - 0.12;
      a.rotation.y = -a.userData.angle + Math.PI / 2;
    } else {
      a.position.y = (a.userData.baseY || 1.88) + Math.abs(Math.sin(Date.now() * 0.004 + a.id)) * 0.07;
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
      target.userData.waveTimer = 2.5;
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
