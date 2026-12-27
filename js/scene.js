/**
 * scene.js — 靜宜國際學院島・冰雪群島 3D 場景核心模組
 * Three.js r160, ES Module
 * 建築感微縮群島：漸層天空、無邊界海面、覆雪松林、方濟樓主塔、
 * 特色副建築、遠山剪影、日夜光影（晨光／暮霞／極光藍夜）與電影史詩運鏡。
 */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/renderers/CSS2DRenderer.js';

let scene, camera, renderer, labelRenderer, controls;
let _canvas;
let _lowQuality = false;
let _reducedMotion = false;
let _timeMode = 'day';
let _resolvedTime = 'day';
let _autoTimer = 0;
let _transitionProgress = 1;
let _transitionFrom = null;
let _transitionTo = null;
let _currentVisuals = null;
let _islandClickCb = null;

// Camera cinematics
let _introActive = false;
let _introOnComplete = null;
let _introElapsed = 0;
let _cinematicLocked = false;
let _flyActive = false;
let _flyElapsed = 0;
let _flyDuration = 1.8;
let _flyFromPos = new THREE.Vector3();
let _flyFromTarget = new THREE.Vector3();
let _flyToPos = new THREE.Vector3();
let _flyToTarget = new THREE.Vector3();
let _flyOnComplete = null;
let _currentIslandId = null;

const OVERVIEW_POS = new THREE.Vector3(2, 34, 62);
const OVERVIEW_TARGET = new THREE.Vector3(-1.5, 1.2, 1.0);

const ISLAND_IDS = [
  'center',
  'island-01', 'island-02', 'island-03', 'island-04', 'island-05',
  'island-06', 'island-07', 'island-08', 'island-09', 'island-10',
  'weather'
];

// 非對稱有機群島佈局：中央方濟主島＋北嶺雙碩士高地＋東翼三學士彎月海灣＋西岸燈塔角＋南岸高中探索港
const ISLAND_CONFIG = {
  'center':    { x: -2.0,  z: 1.5,   elev: 0.45, radius: 6.4, name: '靜宜國際學院島',                       short: '靜宜國際學院島',   nameEn: 'International College', num: 'IC',  code: 'PUIC',  color: '#1e5f53', labelY: 7.9 },
  'island-04': { x: -12.5, z: -18.5, elev: 0.95, radius: 4.3, name: '寰宇管理碩士學位學程島（GMBA）',       short: '寰宇管理碩士島',   nameEn: 'GMBA',                  num: '04',  code: 'GMBA',  color: '#274363', labelY: 6.3 },
  'island-05': { x: 3.5,   z: -22.0, elev: 1.15, radius: 4.3, name: '教育科技碩士學位學程島（GMET）',       short: '教育科技碩士島',   nameEn: 'GMET',                  num: '05',  code: 'GMET',  color: '#3b5d85', labelY: 6.3 },
  'island-01': { x: 18.0,  z: -11.5, elev: 0.20, radius: 4.5, name: '寰宇管理學士學位學島',                 short: '寰宇管理學島',     nameEn: 'BIBA',                  num: '01',  code: 'BIBA',  color: '#1e5f53', labelY: 6.2 },
  'island-02': { x: 24.5,  z: 3.5,   elev: 0.05, radius: 4.6, name: '寰宇外語教育學士學位學程島',           short: '寰宇外語教育島',   nameEn: 'GFLEP',                 num: '02',  code: 'GFLEP', color: '#2d6491', labelY: 6.2 },
  'island-03': { x: 16.0,  z: 16.5,  elev: 0.25, radius: 4.4, name: '智慧媒體與創新科技應用學士學位學程島', short: '智慧媒體科技島',   nameEn: 'IMITA',                 num: '03',  code: 'IMITA', color: '#9c453c', labelY: 6.2 },
  'island-06': { x: -24.5, z: -8.5,  elev: 0.40, radius: 4.4, name: '國際交流島',                           short: '國際交流島',       nameEn: 'Global Mobility',       num: '06',  code: '411',   color: '#b55d2b', labelY: 6.6 },
  'island-07': { x: -22.5, z: 5.5,   elev: -0.05, radius: 4.1, name: '社會服務島',                          short: '社會服務島',       nameEn: 'Service Learning',      num: '07',  code: 'USL',   color: '#7c5a3c', labelY: 6.1 },
  'island-08': { x: -4.0,  z: 17.5,  elev: 0.15, radius: 4.2, name: '專業訓練島',                           short: '專業訓練島',       nameEn: 'Language Training',     num: '08',  code: 'FLC',   color: '#1e5f53', labelY: 6.2 },
  'island-09': { x: 6.5,   z: 21.0,  elev: 0.30, radius: 4.3, name: '科技支持島',                           short: '科技支持島',       nameEn: 'EdTech & Robotics',     num: '09',  code: 'TECH',  color: '#3d7b8c', labelY: 6.3 },
  'island-10': { x: -16.5, z: 18.5,  elev: 0.05, radius: 4.4, name: '高中生解惑島',                         short: '高中生解惑島',     nameEn: 'High School FAQ',       num: '10',  code: 'FAQ',   color: '#8f4b3a', labelY: 6.3 },
  'weather':   { x: -32.0, z: 14.5,  elev: -0.20, radius: 2.9, name: '天氣看板小島',                        short: '氣象礁',           nameEn: 'Weather Station',       num: 'MET', code: 'MET',   color: '#b55d2b', labelY: 5.8 },
};

const islandMeshes = {};
const islandPositions = {};
const islandGroups = {};
const bridgeMeshes = [];

let dirLight, hemiLight, ambientLight, centralPointLight;
let skyDome, skyUniforms, sunMesh, moonMesh;
let starParticles, snowParticles;
let oceanMesh;
let icebergMeshes = [];
let waveRings = [];
let lampBulbs = [];
let lampHalos = [];
let windowMeshes = [];
let rainbowMesh = null;
let windmillBlades = [];
let flagMesh = null;
let fountainParticles = null;
let waterfallParticles = null;
let marketLanterns = [];
let globeSculpture = null;
let gmetPrism = null;
let lighthouseBeam = null;
let campfireGlow = null;
let techRobot = null;
let driftBottleGroup = null;
let driftBottles = [];
let smokePuffs = [];
let fairyLightMeshes = [];
let underwaterGlows = [];
let horizonBalloons = [];
let horizonShips = [];
let auroraMesh = null;
let glowTexture = null;
let softDotTexture = null;
let lagoonTexture = null;

// 精緻冰雪群島光影色系（白天清新、黃昏淡粉暮霞、夜晚清透藍月）
const TIME_SETTINGS = {
  day: {
    dirColor: 0xfff7ea, dirIntensity: 1.85, dirPos: [22, 32, 18],
    hemiSky: 0xd0e6fa, hemiGnd: 0x8ea6b8, hemiIntensity: 0.95,
    ambientColor: 0xdcebf4, ambientIntensity: 0.32,
    skyTop: 0x5da0d6, skyBot: 0xe6f0f7,
    fogColor: 0xdceaf2, oceanColor: 0x62a8be,
    sunOpacity: 1, moonOpacity: 0, starsOpacity: 0, nightFactor: 0,
  },
  dusk: {
    dirColor: 0xffc09c, dirIntensity: 1.25, dirPos: [28, 12, -10],
    hemiSky: 0xd8b2c4, hemiGnd: 0x5d6478, hemiIntensity: 0.72,
    ambientColor: 0xb896a8, ambientIntensity: 0.36,
    skyTop: 0x4c5882, skyBot: 0xf2bfb0,
    fogColor: 0xd4b4c0, oceanColor: 0x4a6f8c,
    sunOpacity: 0.7, moonOpacity: 0.15, starsOpacity: 0.25, nightFactor: 0.45,
  },
  night: {
    dirColor: 0x9ec4f0, dirIntensity: 0.92, dirPos: [-16, 26, -12],
    hemiSky: 0x3b5c8a, hemiGnd: 0x1e2c40, hemiIntensity: 0.62,
    ambientColor: 0x2a405c, ambientIntensity: 0.40,
    skyTop: 0x0d1b30, skyBot: 0x243e61,
    fogColor: 0x182b44, oceanColor: 0x16314a,
    sunOpacity: 0, moonOpacity: 1, starsOpacity: 0.95, nightFactor: 1.0,
  },
};

const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function makeSoftCircleTexture(size = 64, inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, inner.replace(/[\d.]+\)$/, '0.6)'));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function init(canvas) {
  _canvas = canvas;
  let gl;
  try {
    gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) throw new Error('WebGL not supported');
  } catch (e) {
    window.dispatchEvent(new CustomEvent('webgl-failed', { detail: e }));
    throw e;
  }

  softDotTexture = makeSoftCircleTexture(64, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  glowTexture = makeSoftCircleTexture(64, 'rgba(255,220,145,0.95)', 'rgba(255,180,80,0)');
  lagoonTexture = makeSoftCircleTexture(128, 'rgba(116, 212, 206, 0.72)', 'rgba(54, 148, 168, 0)');

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const w = canvas.clientWidth || window.innerWidth;
  const h = canvas.clientHeight || window.innerHeight;
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  labelRenderer = new CSS2DRenderer();
  labelRenderer.setSize(w, h);
  labelRenderer.domElement.style.position = 'absolute';
  labelRenderer.domElement.style.top = '0';
  labelRenderer.domElement.style.left = '0';
  labelRenderer.domElement.style.pointerEvents = 'none';
  if (canvas.parentElement) canvas.parentElement.appendChild(labelRenderer.domElement);

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(TIME_SETTINGS.day.fogColor, 72, 195);

  camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 420);
  camera.position.copy(OVERVIEW_POS);
  camera.lookAt(OVERVIEW_TARGET);

  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 8;
  controls.maxDistance = 122;
  controls.maxPolarAngle = Math.PI / 2.15;
  controls.minPolarAngle = 0.2;
  controls.target.copy(OVERVIEW_TARGET);
  controls.enabled = true;

  _buildLights();
  _buildSky();
  _buildOcean();
  _buildDistantMountains();
  _buildIcebergs();
  _buildHorizonObjects();
  _buildSnow();
  _buildIslands();
  _buildBridges();
  _initDriftBottles();

  window.addEventListener('resize', _onResize);
  canvas.addEventListener('click', _onCanvasClick);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') skipIntro();
  });

  _applyTimeImmediate('day');
}

function _buildLights() {
  dirLight = new THREE.DirectionalLight(0xfff7ea, 1.85);
  dirLight.position.set(22, 32, 18);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 125;
  dirLight.shadow.camera.left = -44;
  dirLight.shadow.camera.right = 44;
  dirLight.shadow.camera.top = 44;
  dirLight.shadow.camera.bottom = -44;
  dirLight.shadow.bias = -0.0008;
  scene.add(dirLight);

  hemiLight = new THREE.HemisphereLight(0xd0e6fa, 0x8ea6b8, 0.95);
  scene.add(hemiLight);

  ambientLight = new THREE.AmbientLight(0xdcebf4, 0.32);
  scene.add(ambientLight);

  // 中央島夜間暖黃氛圍點光（最多 1 盞，避免手機卡頓）
  centralPointLight = new THREE.PointLight(0xffcf86, 0, 18, 1.6);
  centralPointLight.position.set(0, 4.2, 2.2);
  scene.add(centralPointLight);
}

function _buildSky() {
  skyUniforms = {
    topColor: { value: new THREE.Color(TIME_SETTINGS.day.skyTop) },
    bottomColor: { value: new THREE.Color(TIME_SETTINGS.day.skyBot) },
  };
  const skyGeo = new THREE.SphereGeometry(240, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        float t = clamp(pow(max(h, 0.0), 0.65), 0.0, 1.0);
        gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
      }
    `,
  });
  skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // 太陽 + 柔光暈
  sunMesh = new THREE.Group();
  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false })
  );
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTexture, color: 0xffe4a8, transparent: true, opacity: 0.65, depthWrite: false, fog: false })
  );
  sunHalo.scale.set(16, 16, 1);
  sunMesh.add(sunCore, sunHalo);
  sunMesh.position.set(70, 58, -110);
  scene.add(sunMesh);

  // 月亮 + 柔光暈
  moonMesh = new THREE.Group();
  const moonCore = new THREE.Mesh(
    new THREE.SphereGeometry(2.3, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xf0f5ff, fog: false })
  );
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: softDotTexture, color: 0xb4d0f7, transparent: true, opacity: 0.45, depthWrite: false, fog: false })
  );
  moonHalo.scale.set(11, 11, 1);
  moonMesh.add(moonCore, moonHalo);
  moonMesh.position.set(-62, 52, -108);
  moonMesh.visible = false;
  scene.add(moonMesh);

  // 夜晚星空（圓點貼圖）
  const starCount = 1100;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  const rng = mulberry32(42);
  for (let i = 0; i < starCount; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(rng() * 0.85);
    const r = 210;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 12;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    map: softDotTexture,
    size: 1.5,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  starParticles = new THREE.Points(starGeo, starMat);
  scene.add(starParticles);
}

function _buildOcean() {
  // 大範圍無邊界海面，邊緣完全融入地平線霧氣
  const segs = _lowQuality ? 16 : 56;
  const oceanGeo = new THREE.PlaneGeometry(460, 460, segs, segs);
  oceanGeo.rotateX(-Math.PI / 2);
  const posAttr = oceanGeo.attributes.position;
  const origY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) origY[i] = posAttr.getY(i);
  oceanGeo.userData.origY = origY;

  const oceanMat = new THREE.MeshStandardMaterial({
    color: TIME_SETTINGS.day.oceanColor,
    roughness: 0.19,
    metalness: 0.18,
    flatShading: true,
  });
  oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.y = -0.15;
  oceanMesh.receiveShadow = true;
  scene.add(oceanMesh);

  // 海岸透藍淺灘光暈、礁石踏腳石、水下微光水母與白色浪花圈
  const rng = mulberry32(707);
  for (const [, cfg] of Object.entries(ISLAND_CONFIG)) {
    // 淺灘漸層透藍水域
    const shPlane = new THREE.Mesh(
      new THREE.PlaneGeometry((cfg.radius + 4.4) * 2, (cfg.radius + 4.4) * 2),
      new THREE.MeshBasicMaterial({ map: lagoonTexture, transparent: true, opacity: 0.65, depthWrite: false })
    );
    shPlane.rotation.x = -Math.PI / 2;
    shPlane.position.set(cfg.x, -0.04, cfg.z);
    scene.add(shPlane);

    // 海岸浪花圈
    const rGeo = new THREE.RingGeometry(cfg.radius + 0.55, cfg.radius + 1.15, 32);
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xf7fbfe,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(cfg.x, 0.03, cfg.z);
    ring.userData.phase = rng() * Math.PI * 2;
    ring.userData.baseScale = 1;
    scene.add(ring);
    waveRings.push(ring);

    // 淺灘扁圓礁石踏腳石（參考小島立體海岸層次）
    const stoneCount = cfg.radius > 5 ? 6 : 3;
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xddd4c6, roughness: 0.88, flatShading: true });
    for (let s = 0; s < stoneCount; s++) {
      const ang = rng() * Math.PI * 2;
      const dist = cfg.radius + 1.45 + rng() * 1.4;
      const sr = 0.28 + rng() * 0.34;
      const st = new THREE.Mesh(new THREE.CylinderGeometry(sr * 0.85, sr, 0.24, 7), stoneMat);
      st.position.set(cfg.x + Math.cos(ang) * dist, -0.02, cfg.z + Math.sin(ang) * dist);
      st.rotation.y = rng() * Math.PI;
      st.receiveShadow = true;
      scene.add(st);
    }

    // 淺灘水下柔光剪影（海星／微光水母點綴）
    const glowDot = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: softDotTexture, color: 0xb6f0ea, transparent: true, opacity: 0.42, depthWrite: false })
    );
    const ga = rng() * Math.PI * 2;
    const gd = cfg.radius + 2.1 + rng() * 1.1;
    glowDot.scale.set(1.15, 1.15, 1);
    glowDot.position.set(cfg.x + Math.cos(ga) * gd, 0.01, cfg.z + Math.sin(ga) * gd);
    glowDot.userData.phase = rng() * Math.PI * 2;
    scene.add(glowDot);
    underwaterGlows.push(glowDot);
  }
}

function _buildDistantMountains() {
  const rng = mulberry32(2026);
  const group = new THREE.Group();
  const count = 26;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.12;
    const dist = 68 + rng() * 18;
    const h = 11 + rng() * 16;
    const r = 8.5 + rng() * 6.5;

    const peakGroup = new THREE.Group();
    const rockMat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0x7b95ad : 0x6b869e,
      roughness: 0.88,
      flatShading: true,
    });
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), rockMat);
    peak.position.y = h * 0.42;
    peakGroup.add(peak);

    // 副峰剪影（打破單一圓錐感，呈現真實峽灣山脈）
    const subH = h * (0.55 + rng() * 0.25);
    const subPeak = new THREE.Mesh(new THREE.ConeGeometry(r * 0.65, subH, 6), rockMat);
    subPeak.position.set(r * 0.48, subH * 0.38, r * 0.18);
    peakGroup.add(subPeak);

    // 雪頂山冠
    const capH = h * 0.45;
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(r * 0.46, capH, 6),
      new THREE.MeshStandardMaterial({ color: 0xf4f9fd, roughness: 0.82, flatShading: true })
    );
    cap.position.y = h * 0.64;
    peakGroup.add(cap);

    peakGroup.position.set(Math.cos(angle) * dist, -0.4, Math.sin(angle) * dist);
    peakGroup.rotation.y = rng() * Math.PI * 2;
    group.add(peakGroup);
  }
  scene.add(group);
}

function _buildIcebergs() {
  const rng = mulberry32(99);
  // 中遠景大型立體冰山群（18 座，環繞群島外海不擋島嶼）
  const positions = [
    [-34, -24, 1.8], [-22, -35, 2.2], [-4, -38, 2.5], [18, -36, 2.1], [34, -26, 2.3],
    [40, -8, 1.9], [42, 12, 2.2], [34, 28, 1.8], [16, 36, 1.7], [-8, 35, 1.6],
    [-28, 32, 1.9], [-42, 18, 2.1], [-44, -4, 2.0], [-36, -14, 1.4],
    [28, -20, 1.4], [24, 28, 1.3], [-16, -29, 1.3], [10, -31, 1.2],
  ];
  const aquaBaseMat = new THREE.MeshStandardMaterial({ color: 0x76c7d6, roughness: 0.45, flatShading: true });
  const iceMidMat = new THREE.MeshStandardMaterial({ color: 0xd6ebf7, roughness: 0.48, metalness: 0.05, flatShading: true });
  const snowPeakMat = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.45, flatShading: true });

  for (const [px, pz, sc] of positions) {
    const g = new THREE.Group();
    const scale = sc * (0.85 + rng() * 0.35);

    // 水線透藍冰座
    const under = new THREE.Mesh(new THREE.CylinderGeometry(scale * 1.35, scale * 1.55, 0.42, 7), aquaBaseMat);
    under.position.y = -0.04;
    g.add(under);

    // 冰山主體切面
    const baseGeo = new THREE.DodecahedronGeometry(scale * 1.22, 0);
    baseGeo.scale(1.28, 0.62, 1.0);
    const main = new THREE.Mesh(baseGeo, iceMidMat);
    main.position.y = 0.42 * scale * 0.6;
    main.receiveShadow = true;
    main.castShadow = true;
    g.add(main);

    // 雙層冰尖峰
    const spire = new THREE.Mesh(new THREE.ConeGeometry(scale * 0.72, scale * 1.85, 5), snowPeakMat);
    spire.position.set(scale * 0.22, scale * 0.92, -scale * 0.12);
    spire.rotation.z = (rng() - 0.5) * 0.24;
    spire.castShadow = true;
    g.add(spire);

    const spire2 = new THREE.Mesh(new THREE.ConeGeometry(scale * 0.46, scale * 1.25, 5), iceMidMat);
    spire2.position.set(-scale * 0.45, scale * 0.58, scale * 0.24);
    spire2.rotation.z = (rng() - 0.5) * 0.28;
    g.add(spire2);

    g.position.set(px + (rng() - 0.5) * 2.5, 0, pz + (rng() - 0.5) * 2.5);
    g.rotation.y = rng() * Math.PI * 2;
    g.userData.baseY = 0;
    g.userData.floatPhase = rng() * Math.PI * 2;
    scene.add(g);
    icebergMeshes.push(g);
  }

  // 2 座地標級「極地冰拱門」（左右遠景海峽）
  [[-38, -28, 0.55], [37, -22, -0.6]].forEach(([ax, az, rot], idx) => {
    const arch = new THREE.Group();
    const archGeo = new THREE.TorusGeometry(2.6, 0.75, 5, 10, Math.PI);
    const archMesh = new THREE.Mesh(archGeo, iceMidMat);
    archMesh.scale.set(1.15, 1.35, 0.9);
    archMesh.castShadow = true;
    arch.add(archMesh);
    for (const sx of [-2.8, 2.8]) {
      const foot = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 0), snowPeakMat);
      foot.scale.set(1.1, 0.6, 1.0);
      foot.position.set(sx, 0.25, 0);
      arch.add(foot);
    }
    arch.position.set(ax, -0.1, az);
    arch.rotation.y = rot;
    arch.userData.baseY = -0.1;
    arch.userData.floatPhase = idx * 2.1;
    scene.add(arch);
    icebergMeshes.push(arch);
  });

  // 散落外海的平頂碎浮冰塊（增加海面層次）
  for (let i = 0; i < 16; i++) {
    const ang = rng() * Math.PI * 2;
    const rad = 32 + rng() * 18;
    const fr = 0.75 + rng() * 1.15;
    const floe = new THREE.Mesh(new THREE.CylinderGeometry(fr * 0.9, fr, 0.16, 6), snowPeakMat);
    floe.position.set(Math.cos(ang) * rad, 0.02, Math.sin(ang) * rad);
    floe.rotation.y = rng() * Math.PI;
    floe.userData.baseY = 0.02;
    floe.userData.floatPhase = rng() * Math.PI * 2;
    scene.add(floe);
    icebergMeshes.push(floe);
  }
}

function _buildHorizonObjects() {
  // 1. 遠景雙熱氣球（象徵 411 遊留學與國際探索，緩緩巡航於高空背景）
  const balloonSpecs = [
    { angle: -0.75, rad: 48, y: 18.5, speed: 0.028, mainCol: 0xc85d46, bandCol: 0xf7eedc },
    { angle: 2.35,  rad: 52, y: 21.0, speed: 0.022, mainCol: 0x266559, bandCol: 0xe8b556 },
  ];
  balloonSpecs.forEach((sp, idx) => {
    const bg = new THREE.Group();
    const env = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 10, 8),
      new THREE.MeshStandardMaterial({ color: sp.mainCol, roughness: 0.72, flatShading: true })
    );
    env.scale.set(1, 1.22, 1);
    env.position.y = 2.6;
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(1.64, 0.14, 6, 14),
      new THREE.MeshStandardMaterial({ color: sp.bandCol, roughness: 0.75 })
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 2.65;
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.56, 0.68),
      new THREE.MeshStandardMaterial({ color: 0x8a5e3b, roughness: 0.9 })
    );
    basket.position.y = 0.25;
    const flame = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTexture, color: 0xffc86b, transparent: true, opacity: 0.85, depthWrite: false })
    );
    flame.scale.set(1.4, 1.4, 1);
    flame.position.y = 0.95;
    bg.add(env, band, basket, flame);
    bg.position.set(Math.cos(sp.angle) * sp.rad, sp.y, Math.sin(sp.angle) * sp.rad);
    bg.userData = { angle: sp.angle, rad: sp.rad, baseY: sp.y, speed: sp.speed, phase: idx * 2.5 };
    scene.add(bg);
    horizonBalloons.push(bg);
  });

  // 2. 外海雙桅遠航帆船（在冰山航道間緩慢滑行）
  [
    { angle: 0.5,  rad: 44, speed: 0.025 },
    { angle: 3.6,  rad: 50, speed: -0.02 },
  ].forEach((sp, idx) => {
    const ship = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.88, flatShading: true });
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xfbf6ea, roughness: 0.82, side: THREE.DoubleSide });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 2.7), hullMat);
    hull.position.y = 0.22;
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 4), hullMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.z = Math.PI / 4;
    bow.position.set(0, 0.24, 1.75);
    const mast1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.5, 5), hullMat);
    mast1.position.set(0, 1.45, 0.35);
    const mast2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.9, 5), hullMat);
    mast2.position.set(0, 1.15, -0.65);
    const sail1 = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.55), sailMat);
    sail1.position.set(0.05, 1.6, 0.35);
    sail1.rotation.y = Math.PI / 2 + 0.18;
    const sail2 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.15), sailMat);
    sail2.position.set(0.05, 1.3, -0.65);
    sail2.rotation.y = Math.PI / 2 + 0.18;
    const lantern = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTexture, color: 0xffd584, transparent: true, opacity: 0.7, depthWrite: false })
    );
    lantern.scale.set(1.1, 1.1, 1);
    lantern.position.set(0, 0.85, -1.25);
    ship.add(hull, bow, mast1, mast2, sail1, sail2, lantern);
    ship.userData = { angle: sp.angle, rad: sp.rad, speed: sp.speed, phase: idx * 1.9 };
    scene.add(ship);
    horizonShips.push(ship);
  });

  // 3. 夜海北方極光柔光帶（僅於夜晚緩緩浮現）
  const auCanvas = document.createElement('canvas');
  auCanvas.width = 512;
  auCanvas.height = 128;
  const ctx = auCanvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 128);
  g.addColorStop(0, 'rgba(64, 224, 188, 0)');
  g.addColorStop(0.25, 'rgba(72, 232, 184, 0.55)');
  g.addColorStop(0.55, 'rgba(104, 188, 240, 0.45)');
  g.addColorStop(0.8, 'rgba(156, 128, 224, 0.35)');
  g.addColorStop(1, 'rgba(156, 128, 224, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 18, 512, 92);
  const auTex = new THREE.CanvasTexture(auCanvas);
  const auGeo = new THREE.PlaneGeometry(115, 22, 20, 2);
  const auMat = new THREE.MeshBasicMaterial({
    map: auTex,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
  });
  auroraMesh = new THREE.Mesh(auGeo, auMat);
  auroraMesh.position.set(0, 34, -82);
  auroraMesh.rotation.y = 0.08;
  scene.add(auroraMesh);
}

function _buildSnow() {
  const count = _lowQuality ? 300 : 750;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const rng = mulberry32(123);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rng() - 0.5) * 76;
    positions[i * 3 + 1] = rng() * 28 + 2.2;
    positions[i * 3 + 2] = (rng() - 0.5) * 76;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xffffff,
    map: softDotTexture,
    size: 0.28,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  snowParticles = new THREE.Points(geo, mat);
  snowParticles.userData.count = count;
  scene.add(snowParticles);
}

function _buildIslands() {
  for (const [id, cfg] of Object.entries(ISLAND_CONFIG)) {
    const group = new THREE.Group();
    const elev = cfg.elev || 0;
    group.position.set(cfg.x, elev, cfg.z);
    group.userData.islandId = id;

    _buildIslandTerrain(id, cfg, group);
    _buildPlazaAndPath(id, cfg, group);
    _buildBuilding(id, cfg, group);
    _buildTrees(id, cfg, group);
    _buildDock(id, cfg, group);
    _buildFlowerPatch(id, cfg, group);
    _buildRocks(id, cfg, group);

    if (id === 'center') {
      _buildFountain(group, cfg);
      _buildLamps(group, cfg);
      _buildMarketStalls(group, cfg);
      _buildVideoBillboard(group, cfg);
      _buildHeroMountain(group, cfg);
      _buildDioramaProps(id, cfg, group);
    }
    if (id === 'island-01') {
      _buildWindmill(group, cfg);
      _buildIslandLanterns(group, cfg, 2);
      _buildDioramaProps(id, cfg, group);
    }
    if (id === 'island-02') {
      _buildWaterfall(group, cfg);
      _buildRainbow(group, cfg);
      _buildIslandLanterns(group, cfg, 2);
      _buildDioramaProps(id, cfg, group);
    }
    if (id === 'island-03') {
      _buildFlag(group, cfg);
      _buildIslandLanterns(group, cfg, 2);
      _buildDioramaProps(id, cfg, group);
    }
    if (id === 'island-04' || id === 'island-05' || id === 'island-06' || id === 'island-07' || id === 'island-08' || id === 'island-09' || id === 'island-10') {
      _buildIslandLanterns(group, cfg, 2);
      _buildDioramaProps(id, cfg, group);
    }

    if (id !== 'weather') {
      _buildIslandEmblem(id, cfg, group);
    }

    _buildLabel(id, cfg, group);

    scene.add(group);
    islandGroups[id] = group;
    islandPositions[id] = new THREE.Vector3(cfg.x, 0, cfg.z);
    islandMeshes[id] = group.userData.topMesh;
  }
}

function _perturbRadius(geo, seed, amount) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.01) continue;
    const ang = Math.atan2(z, x);
    const noise = Math.sin(ang * 3 + seed) * 0.5 + Math.cos(ang * 5 - seed * 1.7) * 0.3 + Math.sin(ang * 7 + seed * 0.6) * 0.2;
    const factor = 1 + noise * amount;
    pos.setX(i, x * factor);
    pos.setZ(i, z * factor);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

function _buildIslandTerrain(id, cfg, group) {
  const seed = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) * 0.37;
  const r = cfg.radius;

  // 1. 深灰藍岩層基座（隨高低落差延伸至海床，營造真實立體礁岩）
  const elev = cfg.elev || 0;
  const baseH = 1.15 + Math.max(0, elev);
  const baseGeo = new THREE.CylinderGeometry(r + 0.68, r + 0.08, baseH, 20, 1);
  _perturbRadius(baseGeo, seed, 0.085);
  const baseMesh = new THREE.Mesh(
    baseGeo,
    new THREE.MeshStandardMaterial({ color: 0x556777, roughness: 0.95, flatShading: true })
  );
  baseMesh.position.y = -0.55 - Math.max(0, elev) * 0.5;
  group.add(baseMesh);

  // 2. 暖沙色圓潤海灘外裙（參考微縮島嶼柔和沙岸）
  const shoreGeo = new THREE.CylinderGeometry(r + 0.42, r + 0.82, 0.48, 22, 1);
  _perturbRadius(shoreGeo, seed, 0.08);
  const shoreMesh = new THREE.Mesh(
    shoreGeo,
    new THREE.MeshStandardMaterial({ color: 0xe3d4bc, roughness: 0.84, flatShading: true })
  );
  shoreMesh.position.y = 0.06;
  shoreMesh.receiveShadow = true;
  group.add(shoreMesh);

  // 3. 暖灰砂岩階梯護岸
  const wallGeo = new THREE.CylinderGeometry(r * 0.94, r + 0.34, 1.12, 22, 1);
  _perturbRadius(wallGeo, seed, 0.08);
  const wallMesh = new THREE.Mesh(
    wallGeo,
    new THREE.MeshStandardMaterial({ color: 0xb5a999, roughness: 0.9, flatShading: true })
  );
  wallMesh.position.y = 0.8;
  wallMesh.receiveShadow = true;
  wallMesh.castShadow = true;
  group.add(wallMesh);

  // 4. 頂層暖白雪原草台
  const topGeo = new THREE.CylinderGeometry(r * 0.91, r * 0.96, 0.52, 22, 1);
  _perturbRadius(topGeo, seed, 0.08);
  const topMesh = new THREE.Mesh(
    topGeo,
    new THREE.MeshStandardMaterial({ color: 0xf7f4ed, roughness: 0.88, metalness: 0.0, flatShading: true })
  );
  topMesh.position.y = 1.62;
  topMesh.receiveShadow = true;
  topMesh.castShadow = true;
  topMesh.userData.islandId = id;
  group.add(topMesh);
  group.userData.topMesh = topMesh;

  // 5. 海岸圓潤巨石群（貼合沙岸角落增加立體感）
  const rng = mulberry32(id.charCodeAt(0) * 91 + id.length * 17);
  const boulderMat = new THREE.MeshStandardMaterial({ color: 0x9c8f7d, roughness: 0.88, flatShading: true });
  for (let b = 0; b < 3; b++) {
    const bang = b * 2.1 + rng() * 0.8;
    const br = 0.42 + rng() * 0.32;
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 1), boulderMat);
    boulder.scale.set(1.25, 0.72, 1.0);
    boulder.position.set(Math.cos(bang) * (r + 0.32), 0.36, Math.sin(bang) * (r + 0.32));
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    group.add(boulder);
  }

  // 6. 微縮雪丘起伏與色塊拼貼
  for (let i = 0; i < 4; i++) {
    const patchR = 0.65 + rng() * 0.9;
    const pGeo = new THREE.CylinderGeometry(patchR * 0.88, patchR, 0.08, 10);
    const col = i % 2 === 0 ? 0xece6da : 0xe4eef4;
    const pMesh = new THREE.Mesh(pGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, flatShading: true }));
    const ang = rng() * Math.PI * 2;
    const dist = r * (0.28 + rng() * 0.4);
    pMesh.position.set(Math.cos(ang) * dist, 1.88, Math.sin(ang) * dist);
    pMesh.receiveShadow = true;
    group.add(pMesh);
  }
}

function _buildPlazaAndPath(id, cfg, group) {
  if (id === 'weather') return;
  const r = cfg.radius * (id === 'center' ? 0.52 : 0.42);
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r + 0.08, 0.07, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9cfc0, roughness: 0.92, flatShading: true })
  );
  plaza.position.set(0, 1.89, id === 'center' ? 0.4 : 0.5);
  plaza.receiveShadow = true;
  group.add(plaza);

  if (id === 'center') {
    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.55, 20),
      new THREE.MeshStandardMaterial({ color: 0xc5b8a5, roughness: 0.9, side: THREE.DoubleSide })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.set(0, 1.935, 0.4);
    group.add(innerRing);
  }
}

// 真正的層次覆雪松樹（緊貼枝幹與圓潤雪冠，告別飛碟帽！）
function _createSnowPine(scale = 1, seed = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06 * scale, 0.10 * scale, 0.65 * scale, 6),
    new THREE.MeshStandardMaterial({ color: 0x5c3e2a, roughness: 0.95, flatShading: true })
  );
  trunk.position.y = 0.32 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  const greens = [0x265c44, 0x2c6b4f, 0x337858];
  const tiers = [
    { y: 0.92, r: 0.62, h: 0.95 },
    { y: 1.48, r: 0.48, h: 0.85 },
    { y: 1.98, r: 0.33, h: 0.72 },
  ];
  tiers.forEach((tier, i) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(tier.r * scale, tier.h * scale, 7),
      new THREE.MeshStandardMaterial({ color: greens[i], roughness: 0.88, flatShading: true })
    );
    cone.position.y = tier.y * scale;
    cone.rotation.y = seed * 0.7 + i * 0.4;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);

    // 貼合上緣的小比例積雪帽（不會比樹冠寬）
    const capH = tier.h * 0.44 * scale;
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(tier.r * 0.46 * scale, capH, 7),
      new THREE.MeshStandardMaterial({ color: 0xf6f9fc, roughness: 0.85, flatShading: true })
    );
    cap.position.y = (tier.y + tier.h * 0.29) * scale;
    cap.rotation.y = cone.rotation.y;
    cap.castShadow = true;
    g.add(cap);
  });
  return g;
}

function _buildTrees(id, cfg, group) {
  // 預留明確位置避免擋住建築、碼頭、橋樑或天氣看板
  const layouts = {
    'center':    [[-4.4, -2.5, 1.0], [-4.6, 1.4, 0.85], [4.5, -2.4, 0.95], [-2.5, -4.4, 0.9], [2.4, -4.2, 0.78]],
    'island-01': [[-3.1, -1.6, 0.92], [-3.15, 0.35, 0.78], [2.9, -2.2, 0.96], [1.4, -3.1, 0.75]],
    'island-02': [[-3.1, 0.4, 0.86], [2.7, -1.8, 0.95], [2.5, 1.9, 0.78], [-1.3, -3.0, 0.82]],
    'island-03': [[-2.9, -1.5, 0.92], [-3.15, 0.35, 0.8], [2.9, -1.5, 0.82], [2.5, 2.1, 0.88]],
    'island-04': [[-2.9, -1.5, 0.88], [2.8, -1.6, 0.9], [-3.1, 0.45, 0.76], [2.6, 1.7, 0.82]],
    'island-05': [[-2.8, -1.6, 0.86], [2.8, -1.5, 0.9], [-3.1, 0.45, 0.76], [2.6, 1.8, 0.8]],
    'island-06': [[-2.8, -1.7, 0.88], [2.7, -1.4, 0.92], [2.5, 2.0, 0.76]],
    'island-07': [[-2.9, -1.4, 0.92], [2.8, -1.5, 0.88], [-3.1, 0.45, 0.78], [2.4, 1.9, 0.76]],
    'island-08': [[-2.8, -1.6, 0.9], [2.8, -1.6, 0.86], [-3.1, 0.45, 0.76]],
    'island-09': [[-2.9, -1.6, 0.88], [2.8, -1.6, 0.9], [-3.1, 0.45, 0.76]],
    'island-10': [[-2.9, -1.5, 0.9], [2.8, -1.5, 0.88], [-3.1, 0.45, 0.78], [2.5, 1.9, 0.76]],
    'weather':   [[-1.6, -1.3, 0.72], [1.5, -1.4, 0.65]],
  };
  const spots = layouts[id] || [];
  spots.forEach(([x, z, s], idx) => {
    const tree = _createSnowPine(s, idx + id.length);
    tree.position.set(x, 1.88, z);
    group.add(tree);
  });
}

function _createPitchedRoof(w, d, h, color = 0x9b5138) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(0, h);
  shape.lineTo(w / 2, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  const roof = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.82, flatShading: true }));
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  // 屋頂薄積雪
  const snowShape = new THREE.Shape();
  snowShape.moveTo(-w / 2 - 0.08, 0.04);
  snowShape.lineTo(0, h + 0.12);
  snowShape.lineTo(w / 2 + 0.08, 0.04);
  snowShape.lineTo(w / 2 - 0.12, -0.02);
  snowShape.lineTo(0, h - 0.08);
  snowShape.lineTo(-w / 2 + 0.12, -0.02);
  snowShape.closePath();
  const snowGeo = new THREE.ExtrudeGeometry(snowShape, { depth: d + 0.14, bevelEnabled: false });
  snowGeo.translate(0, 0, -(d + 0.14) / 2);
  const snow = new THREE.Mesh(snowGeo, new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.86, flatShading: true }));
  g.add(snow);
  return g;
}

function _addWindowRow(parent, xCoords, y, z, rotY = 0, w = 0.34, h = 0.44) {
  xCoords.forEach(x => {
    const winMat = new THREE.MeshBasicMaterial({ color: 0x3b4d5e });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winMat);
    win.position.set(x, y, z);
    win.rotation.y = rotY;
    win.userData.isWindow = true;
    parent.add(win);
    windowMeshes.push(win);
  });
}

function _buildBuilding(id, cfg, group) {
  if (id === 'weather') {
    // 小氣象觀測屋（放在看板側後方，不遮看板）
    const hut = new THREE.Group();
    hut.position.set(0.3, 1.88, -1.35);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xeee6d8, roughness: 0.86, flatShading: true })
    );
    body.position.y = 0.425;
    body.castShadow = true;
    hut.add(body);
    const roof = _createPitchedRoof(1.3, 1.1, 0.48, 0x3b6e6c);
    roof.position.y = 0.85;
    hut.add(roof);
    group.add(hut);
    return;
  }

  const bGroup = new THREE.Group();
  const redBrick = new THREE.MeshStandardMaterial({ color: 0x9e4b3a, roughness: 0.88, flatShading: true });
  const limestone = new THREE.MeshStandardMaterial({ color: 0xeee5d5, roughness: 0.84, flatShading: true });
  const warmStone = new THREE.MeshStandardMaterial({ color: 0xd9cbb4, roughness: 0.88, flatShading: true });
  const trimGreen = new THREE.MeshStandardMaterial({ color: 0x1e5f53, roughness: 0.8, flatShading: true });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x5c3a24, roughness: 0.9 });

  if (id === 'center') {
    // 方濟樓（St. Francis Hall）：暖紅磚牆體 + 淺米白水平遮陽飾帶 + 歐式圓柱尖塔 + 穿透柱廊
    bGroup.position.set(0, 1.88, -1.35);

    // 基座台階
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.26, 2.75), warmStone);
    plinth.position.y = 0.13;
    plinth.receiveShadow = true;
    bGroup.add(plinth);

    // 主樓紅磚量體
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(4.35, 1.92, 2.2), redBrick);
    mainBody.position.y = 1.22;
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    bGroup.add(mainBody);

    // 方濟樓特色：米白色水平石材飾帶與女兒牆線條
    [0.62, 1.38, 2.16].forEach(by => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.11, 2.3), limestone);
      strip.position.y = by;
      bGroup.add(strip);
    });

    // 前方開放式穿透迴廊柱列（Colonnade）
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.14, 0.72), limestone);
    porchRoof.position.set(0, 1.36, 1.36);
    porchRoof.castShadow = true;
    bGroup.add(porchRoof);
    [-1.9, -1.25, -0.62, 0.62, 1.25, 1.9].forEach(px => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 1.1, 8), limestone);
      col.position.set(px, 0.8, 1.56);
      col.castShadow = true;
      bGroup.add(col);
    });

    // 雙側斜頂屋瓦 + 積雪
    const mainRoof = _createPitchedRoof(4.65, 2.46, 0.86, 0x823e30);
    mainRoof.position.y = 2.22;
    bGroup.add(mainRoof);

    // 方濟樓最具辨識度的「歐式紅磚圓塔」（右側偏中）
    const roundTower = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.92, 3.65, 14), redBrick);
    roundTower.position.set(0, 2.08, 0.05);
    roundTower.castShadow = true;
    bGroup.add(roundTower);

    // 圓塔米白石環飾帶
    [2.32, 3.35, 3.82].forEach(ry => {
      const ringBand = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.12, 14), limestone);
      ringBand.position.set(0, ry, 0.05);
      bGroup.add(ringBand);
    });

    // 圓塔銅綠圓錐屋頂
    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(1.12, 1.32, 14),
      new THREE.MeshStandardMaterial({ color: 0x26584f, roughness: 0.7, flatShading: true })
    );
    spire.position.set(0, 4.52, 0.05);
    spire.castShadow = true;
    bGroup.add(spire);
    // 塔頂薄雪尖帽
    const spireSnow = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 0.52, 14),
      new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.85, flatShading: true })
    );
    spireSnow.position.set(0, 4.92, 0.05);
    bGroup.add(spireSnow);

    // 大門與門簷
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.98, 0.1), doorMat);
    door.position.set(0, 0.74, 1.12);
    bGroup.add(door);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.5), trimGreen);
    awning.position.set(0, 1.44, 1.44);
    bGroup.add(awning);

    // 前後窗戶與圓塔鐘面
    _addWindowRow(bGroup, [-1.58, -0.95, 0.95, 1.58], 1.72, 1.11, 0);
    _addWindowRow(bGroup, [-1.58, -0.95, 0.95, 1.58], 1.72, -1.11, Math.PI);
    _addWindowRow(bGroup, [0], 2.86, 0.89, 0, 0.44, 0.52);
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.32, 16),
      new THREE.MeshBasicMaterial({ color: 0xfffaf0 })
    );
    clockFace.position.set(0, 3.48, 0.90);
    bGroup.add(clockFace);

  } else if (id === 'island-01') {
    // 寰宇管理島：方濟樓紅磚側翼 + 玻璃帷幕跨國會議廳
    bGroup.position.set(0.2, 1.88, -0.8);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 1.8), redBrick);
    wing.position.set(-0.4, 0.825, 0);
    wing.castShadow = true;
    wing.receiveShadow = true;
    bGroup.add(wing);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 1.88), limestone);
    band.position.set(-0.4, 1.58, 0);
    bGroup.add(band);
    const roof = _createPitchedRoof(2.95, 2.05, 0.72, 0x7e3b2e);
    roof.position.set(-0.4, 1.65, 0);
    bGroup.add(roof);

    // 跨國會議廳（玻璃圓弧感量體）
    const hall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.88, 1.15, 8),
      new THREE.MeshStandardMaterial({ color: 0x6ba0b8, roughness: 0.25, metalness: 0.2, flatShading: true })
    );
    hall.position.set(1.3, 0.58, 0.35);
    hall.castShadow = true;
    bGroup.add(hall);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.84, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xeef4f8, roughness: 0.6, flatShading: true })
    );
    dome.position.set(1.3, 1.14, 0.35);
    bGroup.add(dome);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.08), doorMat);
    door.position.set(-0.4, 0.4, 0.91);
    bGroup.add(door);
    _addWindowRow(bGroup, [-1.15, 0.35], 1.12, 0.91, 0);
    _addWindowRow(bGroup, [-1.15, -0.4, 0.35], 1.12, -0.91, Math.PI);

  } else if (id === 'island-02') {
    // 寰宇外語教育島：方濟樓紅磚側翼 + 語言教育館（斜頂雙語書院）
    bGroup.position.set(-0.2, 1.88, -0.85);

    const main = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.75, 1.75), redBrick);
    main.position.y = 0.875;
    main.castShadow = true;
    bGroup.add(main);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 1.84), limestone);
    band.position.y = 1.66;
    bGroup.add(band);
    const roof = _createPitchedRoof(2.85, 2.05, 0.82, 0x26584f);
    roof.position.y = 1.75;
    bGroup.add(roof);

    // 語言實驗室副翼
    const annex = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.1, 1.3), limestone);
    annex.position.set(-1.6, 0.55, 0.35);
    annex.castShadow = true;
    bGroup.add(annex);
    const aRoof = _createPitchedRoof(1.58, 1.52, 0.52, 0x823e30);
    aRoof.position.set(-1.6, 1.1, 0.35);
    bGroup.add(aRoof);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.78, 0.08), doorMat);
    door.position.set(0, 0.39, 0.885);
    bGroup.add(door);
    _addWindowRow(bGroup, [-0.75, 0.75], 1.15, 0.885, 0);
    _addWindowRow(bGroup, [-0.75, 0, 0.75], 1.15, -0.885, Math.PI);

  } else if (id === 'island-03') {
    // 智慧媒體島：方濟樓 + 現代感媒體創作工作室與訊號塔
    bGroup.position.set(0.1, 1.88, -0.8);

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.45, 1.85), limestone);
    base.position.y = 0.725;
    base.castShadow = true;
    bGroup.add(base);

    // 現代斜切科技屋頂
    const studioRoof = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 0.24, 2.15),
      new THREE.MeshStandardMaterial({ color: 0x355068, roughness: 0.45, metalness: 0.25, flatShading: true })
    );
    studioRoof.position.y = 1.55;
    studioRoof.rotation.z = -0.11;
    studioRoof.castShadow = true;
    bGroup.add(studioRoof);

    // 天窗玻璃帶
    const skylight = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.16, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x7cb8d4, roughness: 0.2, metalness: 0.3 })
    );
    skylight.position.set(-0.2, 1.72, 0);
    skylight.rotation.z = -0.11;
    bGroup.add(skylight);

    // 訊號天線（低調細緻）
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.6, 6), warmStone);
    mast.position.set(1.1, 2.35, -0.4);
    bGroup.add(mast);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xe07a3d }));
    beacon.position.set(1.1, 3.18, -0.4);
    bGroup.add(beacon);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.82, 0.08), doorMat);
    door.position.set(0.55, 0.41, 0.935);
    bGroup.add(door);
    _addWindowRow(bGroup, [-0.85, -0.25], 0.92, 0.935, 0, 0.46, 0.56);
    _addWindowRow(bGroup, [-0.75, 0, 0.75], 0.95, -0.935, Math.PI);

  } else if (id === 'island-04') {
    // 寰宇管理碩士學程島（GMBA）：方濟樓紅磚商管研究生院 + 旋轉地球儀雕塑
    bGroup.position.set(0, 1.88, -0.75);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 1.8), redBrick);
    hall.position.y = 0.9;
    hall.castShadow = true;
    bGroup.add(hall);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.1, 1.88), limestone);
    band.position.y = 1.7;
    bGroup.add(band);
    const roof = _createPitchedRoof(3.15, 2.05, 0.85, 0x274363);
    roof.position.y = 1.8;
    bGroup.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.08), doorMat);
    door.position.set(0, 0.44, 0.91);
    bGroup.add(door);
    _addWindowRow(bGroup, [-0.9, 0.9], 1.18, 0.91, 0);
    _addWindowRow(bGroup, [-0.9, 0, 0.9], 1.18, -0.91, Math.PI);

    // 旋轉地球儀雕塑（象徵多國籍研究生與雙聯三聯）
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.55, 8), warmStone);
    pedestal.position.set(0, 0.275, 2.05);
    bGroup.add(pedestal);
    const globe = new THREE.Group();
    globe.position.set(0, 1.05, 2.05);
    const sphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.45, 1),
      new THREE.MeshStandardMaterial({ color: 0x3b7fa8, roughness: 0.45, flatShading: true })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.035, 6, 20),
      new THREE.MeshStandardMaterial({ color: 0xc99346, metalness: 0.4, roughness: 0.4 })
    );
    ring.rotation.x = 0.5;
    globe.add(sphere, ring);
    bGroup.add(globe);
    globeSculpture = globe;

  } else if (id === 'island-05') {
    // 教育科技碩士學位學程島（GMET）：現代 AI 教育科技館 + 浮動光學稜鏡雕塑
    bGroup.position.set(0, 1.88, -0.75);
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.65, 1.8), limestone);
    base.position.y = 0.825;
    base.castShadow = true;
    bGroup.add(base);
    // 玻璃中庭立面
    const atrium = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 1.35, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x6ba8c7, roughness: 0.18, metalness: 0.28 })
    );
    atrium.position.set(0, 0.72, 0.88);
    bGroup.add(atrium);
    // 雙層水平遮陽板
    [1.68, 1.92].forEach((ry, i) => {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(3.05 - i * 0.25, 0.12, 2.05 - i * 0.18),
        new THREE.MeshStandardMaterial({ color: i === 0 ? 0x3b5d85 : 0xeee5d5, roughness: 0.55, flatShading: true })
      );
      fin.position.y = ry;
      fin.castShadow = true;
      bGroup.add(fin);
    });
    _addWindowRow(bGroup, [-0.95, 0.95], 1.05, 0.91, 0);
    _addWindowRow(bGroup, [-0.9, 0, 0.9], 1.05, -0.91, Math.PI);

    // 旋轉光學晶體稜鏡（象徵 AI 學習分析與教育科技）
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.5, 8), warmStone);
    pBase.position.set(0, 0.25, 2.05);
    bGroup.add(pBase);
    const prismGroup = new THREE.Group();
    prismGroup.position.set(0, 1.08, 2.05);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({ color: 0x5ab8d4, roughness: 0.15, metalness: 0.35, flatShading: true })
    );
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.03, 6, 20),
      new THREE.MeshStandardMaterial({ color: 0xd4a450, metalness: 0.45, roughness: 0.35 })
    );
    orbitRing.rotation.x = 1.1;
    prismGroup.add(crystal, orbitRing);
    bGroup.add(prismGroup);
    gmetPrism = prismGroup;

  } else if (id === 'island-06') {
    // 國際交流島：紅白條紋極地燈塔 + 港務小屋
    bGroup.position.set(0, 1.88, -0.5);
    const house = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 1.5), limestone);
    house.position.set(-0.75, 0.6, 0.2);
    house.castShadow = true;
    bGroup.add(house);
    const hRoof = _createPitchedRoof(2.2, 1.75, 0.6, 0x9b5138);
    hRoof.position.set(-0.75, 1.2, 0.2);
    bGroup.add(hRoof);
    _addWindowRow(bGroup, [-1.1, -0.4], 0.72, 0.96, 0);

    // 燈塔塔身
    const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.8, 10), limestone);
    lhBase.position.set(0.95, 1.4, -0.2);
    lhBase.castShadow = true;
    bGroup.add(lhBase);
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.57, 0.7, 10), new THREE.MeshStandardMaterial({ color: 0xb55d2b, roughness: 0.8 }));
    stripe.position.set(0.95, 1.55, -0.2);
    bGroup.add(stripe);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.52, 8), new THREE.MeshBasicMaterial({ color: 0xffe49e }));
    lantern.position.set(0.95, 3.05, -0.2);
    bGroup.add(lantern);
    const lhCap = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0x1e5f53, flatShading: true }));
    lhCap.position.set(0.95, 3.55, -0.2);
    bGroup.add(lhCap);

    // 旋轉光束
    const beamGroup = new THREE.Group();
    beamGroup.position.set(0.95, 3.05, -0.2);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.9, 4.2, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe9a6, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
    );
    cone.rotation.z = Math.PI / 2;
    cone.position.x = 2.1;
    beamGroup.add(cone);
    bGroup.add(beamGroup);
    lighthouseBeam = beamGroup;

  } else if (id === 'island-07') {
    // 社會服務島：暖木社區交流館 + 星光營火
    bGroup.position.set(0, 1.88, -0.8);
    const timber = new THREE.MeshStandardMaterial({ color: 0xb5885c, roughness: 0.9, flatShading: true });
    const lodge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 1.8), timber);
    lodge.position.y = 0.75;
    lodge.castShadow = true;
    bGroup.add(lodge);
    const lRoof = _createPitchedRoof(3.0, 2.1, 0.85, 0x8f4639);
    lRoof.position.y = 1.5;
    bGroup.add(lRoof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.8, 0.08), doorMat);
    door.position.set(0, 0.4, 0.91);
    bGroup.add(door);
    _addWindowRow(bGroup, [-0.82, 0.82], 0.95, 0.91, 0);

    // 溫暖營火（木柴 + 火焰光點）
    const fireBase = new THREE.Group();
    fireBase.position.set(0, 0.06, 2.1);
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 5), doorMat);
      log.rotation.z = Math.PI / 2;
      log.rotation.y = (i * Math.PI) / 4;
      log.position.y = 0.06;
      fireBase.add(log);
    }
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.52, 6),
      new THREE.MeshBasicMaterial({ color: 0xff9f45 })
    );
    flame.position.y = 0.34;
    fireBase.add(flame);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xffa852, transparent: true, opacity: 0.72, depthWrite: false }));
    halo.scale.set(1.8, 1.8, 1);
    halo.position.y = 0.42;
    fireBase.add(halo);
    campfireGlow = { flame, halo };
    bGroup.add(fireBase);

  } else if (id === 'island-08') {
    // 專業訓練島：紅磚講堂 + 英語角小亭
    bGroup.position.set(0, 1.88, -0.75);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 1.75), redBrick);
    hall.position.set(-0.3, 0.825, 0);
    hall.castShadow = true;
    bGroup.add(hall);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 1.84), limestone);
    band.position.set(-0.3, 1.56, 0);
    bGroup.add(band);
    const roof = _createPitchedRoof(2.95, 2.0, 0.78, 0x1e5f53);
    roof.position.set(-0.3, 1.65, 0);
    bGroup.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.08), doorMat);
    door.position.set(-0.3, 0.4, 0.885);
    bGroup.add(door);
    _addWindowRow(bGroup, [-1.05, 0.45], 1.08, 0.885, 0);

    // 英語角六角涼亭
    const gazebo = new THREE.Group();
    gazebo.position.set(1.65, 0, 1.05);
    const gRoof = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.55, 6), new THREE.MeshStandardMaterial({ color: 0xb55d2b, flatShading: true }));
    gRoof.position.y = 1.35;
    gazebo.add(gRoof);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 5), warmStone);
      p.position.set(Math.cos(a) * 0.52, 0.55, Math.sin(a) * 0.52);
      gazebo.add(p);
    }
    bGroup.add(gazebo);

  } else if (id === 'island-09') {
    // 科技支持島：穹頂科技館 + 互動小機器人地標（VR／平板／機器人）
    bGroup.position.set(0, 1.88, -0.75);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, 0.9, 10), limestone);
    base.position.y = 0.45;
    base.castShadow = true;
    bGroup.add(base);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x5c8fb0, roughness: 0.3, metalness: 0.25, flatShading: true })
    );
    dome.position.y = 0.88;
    dome.castShadow = true;
    bGroup.add(dome);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.07, 6, 20), trimGreen);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.9;
    bGroup.add(ring);

    // 可愛低多邊形教育小機器人
    const bot = new THREE.Group();
    bot.position.set(0, 0, 2.05);
    const botMetal = new THREE.MeshStandardMaterial({ color: 0xe6eef4, roughness: 0.4, metalness: 0.25, flatShading: true });
    const botBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.42), botMetal);
    botBody.position.y = 0.58;
    botBody.castShadow = true;
    const botHead = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.38), botMetal);
    botHead.position.y = 1.12;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.04), new THREE.MeshBasicMaterial({ color: 0x45d1b8 }));
    visor.position.set(0, 1.14, 0.19);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 5), trimGreen);
    ant.position.y = 1.4;
    const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), new THREE.MeshBasicMaterial({ color: 0xf59e42 }));
    antTip.position.y = 1.52;
    for (const sx of [-0.15, 0.15]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.16), trimGreen);
      leg.position.set(sx, 0.14, 0);
      bot.add(leg);
    }
    bot.add(botBody, botHead, visor, ant, antTip);
    bGroup.add(bot);
    techRobot = bot;

  } else if (id === 'island-10') {
    // 高中生解惑島：新生諮詢紅磚書亭 + 多向學程路標（ColleGo! 選系指引）
    bGroup.position.set(0, 1.88, -0.75);
    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.55, 1.65), redBrick);
    kiosk.position.set(-0.2, 0.775, 0);
    kiosk.castShadow = true;
    bGroup.add(kiosk);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.12, 1.76), limestone);
    trim.position.set(-0.2, 1.48, 0);
    bGroup.add(trim);
    const kRoof = _createPitchedRoof(2.75, 1.95, 0.75, 0x8f4b3a);
    kRoof.position.set(-0.2, 1.55, 0);
    bGroup.add(kRoof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.08), doorMat);
    door.position.set(-0.2, 0.4, 0.835);
    bGroup.add(door);
    _addWindowRow(bGroup, [-0.9, 0.5], 0.98, 0.835, 0);

    // 學程指引木路標（象徵高中生探索選系）
    const signGroup = new THREE.Group();
    signGroup.position.set(1.5, 0, 1.35);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 2.2, 6), doorMat);
    pole.position.y = 1.1;
    pole.castShadow = true;
    signGroup.add(pole);
    [
      { y: 1.92, rot: 0.35, col: 0x1e5f53 },
      { y: 1.58, rot: -0.45, col: 0x2d6491 },
      { y: 1.24, rot: 0.85, col: 0x9c453c }
    ].forEach(s => {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.2, 0.07),
        new THREE.MeshStandardMaterial({ color: s.col, roughness: 0.78, flatShading: true })
      );
      board.position.set(0, s.y, 0);
      board.rotation.y = s.rot;
      signGroup.add(board);
    });
    bGroup.add(signGroup);
  }

  group.add(bGroup);
}

function _buildDock(id, cfg, group) {
  const dock = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8f6b47, roughness: 0.92, flatShading: true });
  const plank = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 2.4), wood);
  plank.position.set(0, 0.24, cfg.radius + 0.5);
  plank.castShadow = true;
  plank.receiveShadow = true;
  dock.add(plank);
  for (const sx of [-0.62, 0.62]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.95, 6), wood);
    post.position.set(sx, 0.35, cfg.radius + 1.55);
    dock.add(post);
  }
  group.add(dock);
}

function _buildFlowerPatch(id, cfg, group) {
  if (id === 'weather') return;
  const rng = mulberry32(id.charCodeAt(2) * 13 + 3);
  const colors = [0xd96b70, 0xe8b658, 0x7b9cc9, 0x88b38b];
  const baseX = id === 'center' ? -2.9 : -1.8;
  const baseZ = id === 'center' ? 2.5 : 2.0;

  const bed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.02, 0.12, 8),
    new THREE.MeshStandardMaterial({ color: 0x7d6552, roughness: 0.95, flatShading: true })
  );
  bed.position.set(baseX, 1.9, baseZ);
  group.add(bed);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + rng() * 0.4;
    const d = 0.22 + rng() * 0.55;
    const f = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.8, flatShading: true })
    );
    f.position.set(baseX + Math.cos(ang) * d, 2.02, baseZ + Math.sin(ang) * d);
    group.add(f);
  }
}

function _buildRocks(id, cfg, group) {
  const rng = mulberry32(id.length * 41 + 9);
  const mat = new THREE.MeshStandardMaterial({ color: 0x7d8f9c, roughness: 0.94, flatShading: true });
  for (let i = 0; i < 4; i++) {
    const s = 0.22 + rng() * 0.26;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat);
    const ang = rng() * Math.PI * 2;
    const d = cfg.radius * 0.78;
    rock.position.set(Math.cos(ang) * d, 1.88 + s * 0.35, Math.sin(ang) * d);
    rock.scale.set(1.2, 0.72, 1.0);
    rock.castShadow = true;
    group.add(rock);
  }
}

function _buildMarketStalls(group) {
  const spots = [
    { x: 3.1, z: 2.3, rot: -0.5, awning: 0xb55d2b },
    { x: 1.9, z: 3.4, rot: -0.25, awning: 0x1e5f53 },
  ];
  spots.forEach(s => {
    const g = new THREE.Group();
    g.position.set(s.x, 1.88, s.z);
    g.rotation.y = s.rot;

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.58, 0.65), new THREE.MeshStandardMaterial({ color: 0x9c7853, roughness: 0.9, flatShading: true }));
    base.position.y = 0.29;
    base.castShadow = true;
    g.add(base);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.9 });
    for (const px of [-0.52, 0.52]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 5), poleMat);
      p.position.set(px, 0.62, -0.24);
      g.add(p);
    }

    const awning = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.88), new THREE.MeshStandardMaterial({ color: s.awning, roughness: 0.8, flatShading: true }));
    awning.position.set(0, 1.24, 0.04);
    awning.rotation.x = 0.22;
    awning.castShadow = true;
    g.add(awning);

    // 夜間燈籠光點
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }));
    bulb.position.set(0, 1.12, 0.34);
    g.add(bulb);
    marketLanterns.push(bulb);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xffd285, transparent: true, opacity: 0, depthWrite: false }));
    halo.scale.set(1.1, 1.1, 1);
    halo.position.copy(bulb.position);
    g.add(halo);
    lampHalos.push(halo);

    group.add(g);
  });
}

function _buildFountain(group) {
  const fGroup = new THREE.Group();
  fGroup.position.set(0, 1.9, 1.85);
  const stone = new THREE.MeshStandardMaterial({ color: 0xc9d2d8, roughness: 0.8, flatShading: true });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.85, 0.26, 12), stone);
  basin.position.y = 0.13;
  fGroup.add(basin);
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: 0x5ab2c9, roughness: 0.25 })
  );
  water.position.y = 0.26;
  fGroup.add(water);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.55, 8), stone);
  pillar.position.y = 0.45;
  fGroup.add(pillar);

  const count = 42;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const vel = [];
  for (let i = 0; i < count; i++) {
    pos[i * 3] = 0;
    pos[i * 3 + 1] = 0.72;
    pos[i * 3 + 2] = 0;
    vel.push({ a: (i / count) * Math.PI * 2, sp: 0.35 + (i % 5) * 0.08, ph: Math.random() });
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xdff5ff, map: softDotTexture, size: 0.18, transparent: true, opacity: 0.9, depthWrite: false }));
  pts.userData.vel = vel;
  fGroup.add(pts);
  fountainParticles = pts;
  group.add(fGroup);
}

function _buildLamps(group) {
  const positions = [[-2.0, 1.3], [2.0, 1.3], [-2.0, -3.3], [2.0, -3.3]];
  positions.forEach(([x, z]) => _addLampPost(group, x, z));
}

function _buildIslandLanterns(group, cfg, count) {
  const coords = [[cfg.radius * 0.42, cfg.radius * 0.35], [-cfg.radius * 0.42, cfg.radius * 0.35]];
  for (let i = 0; i < count; i++) _addLampPost(group, coords[i][0], coords[i][1]);
}

function _addLampPost(group, x, z) {
  const lg = new THREE.Group();
  lg.position.set(x, 1.88, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 1.75, 6), new THREE.MeshStandardMaterial({ color: 0x2f3b44, roughness: 0.65, metalness: 0.4 }));
  pole.position.y = 0.875;
  pole.castShadow = true;
  lg.add(pole);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff5d6 }));
  bulb.position.y = 1.82;
  lg.add(bulb);
  lampBulbs.push(bulb);

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xffd285, transparent: true, opacity: 0, depthWrite: false }));
  halo.scale.set(1.9, 1.9, 1);
  halo.position.y = 1.82;
  lg.add(halo);
  lampHalos.push(halo);

  group.add(lg);
}

function _buildWindmill(group) {
  const wg = new THREE.Group();
  wg.position.set(-2.95, 1.88, 0.55);

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.56, 2.25, 8),
    new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.88, flatShading: true })
  );
  body.position.y = 1.125;
  body.castShadow = true;
  wg.add(body);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0x9b5138, roughness: 0.8, flatShading: true })
  );
  cap.position.y = 2.48;
  wg.add(cap);

  const hub = new THREE.Group();
  hub.position.set(0, 1.95, 0.42);
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.82, side: THREE.DoubleSide });
  const armMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.9 });
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI) / 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, 0.05), armMat);
    arm.position.y = 0.68;
    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.0, 0.02), sailMat);
    sail.position.set(0.16, 0.82, 0.02);
    blade.add(arm, sail);
    hub.add(blade);
  }
  wg.add(hub);
  windmillBlades.push(hub);
  group.add(wg);
}

function _buildWaterfall(group, cfg) {
  const count = 48;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 0.85;
    pos[i * 3 + 1] = Math.random() * 1.85;
    pos[i * 3 + 2] = cfg.radius * 0.93 + Math.random() * 0.35;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  waterfallParticles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xbde8f8, map: softDotTexture, size: 0.3, transparent: true, opacity: 0.85, depthWrite: false })
  );
  group.add(waterfallParticles);
}

function _buildRainbow(group) {
  const rGroup = new THREE.Group();
  const cols = [0xd97373, 0xe8a468, 0xe8d572, 0x7cb88b, 0x6ba5d1, 0x9b86c7];
  cols.forEach((c, i) => {
    const t = new THREE.Mesh(
      new THREE.TorusGeometry(4.4 - i * 0.17, 0.08, 6, 36, Math.PI),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.38, depthWrite: false })
    );
    rGroup.add(t);
  });
  rGroup.position.set(0, 1.8, -1.8);
  rGroup.rotation.y = 0.25;
  group.add(rGroup);
  rainbowMesh = rGroup;
}

function _buildFlag(group) {
  const fg = new THREE.Group();
  fg.position.set(-2.0, 1.88, 0.8);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.5, 6), new THREE.MeshStandardMaterial({ color: 0x3b4954, metalness: 0.4 }));
  pole.position.y = 1.25;
  fg.add(pole);
  const fGeo = new THREE.PlaneGeometry(1.15, 0.68, 8, 2);
  flagMesh = new THREE.Mesh(fGeo, new THREE.MeshStandardMaterial({ color: 0x1e5f53, side: THREE.DoubleSide, roughness: 0.8 }));
  flagMesh.position.set(0.6, 2.15, 0);
  fg.add(flagMesh);
  group.add(fg);
}

function _buildVideoBillboard(group) {
  // 中央島右前方廣場：系所宣傳影片 3D 看板（點擊開啟 YouTube 官方影音牆）
  const board = new THREE.Group();
  board.position.set(3.45, 1.88, 1.45);
  board.rotation.y = -0.42;

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x2a353d, roughness: 0.55, metalness: 0.4 });
  for (const px of [-0.95, 0.95]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.25, 6), steelMat);
    leg.position.set(px, 0.62, 0);
    leg.castShadow = true;
    board.add(leg);
  }
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.58, 0.14), steelMat);
  frame.position.set(0, 1.72, -0.02);
  frame.castShadow = true;
  board.add(frame);

  // 看板貼圖（高質感深青建築影音看板 + 播放鍵）
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 312;
  const ctx = cv.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 512, 312);
  grad.addColorStop(0, '#132833');
  grad.addColorStop(1, '#1e4a44');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 312);
  ctx.strokeStyle = 'rgba(218, 179, 112, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 288);

  // 播放圓鈕
  ctx.beginPath();
  ctx.arc(256, 128, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#c43e2e';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(244, 108);
  ctx.lineTo(278, 128);
  ctx.lineTo(244, 148);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8f4ec';
  ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
  ctx.fillText('系所官方宣傳影片看板', 256, 214);
  ctx.fillStyle = '#c5dbd4';
  ctx.font = '500 17px "Noto Sans TC", sans-serif';
  ctx.fillText('點擊觀看 YouTube 學院・學程・ColleGo! 影音', 256, 252);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.38, 1.42),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  );
  screen.position.set(0, 1.72, 0.06);
  screen.userData.isVideoBoard = true;
  board.add(screen);
  // 放映台前方階梯木長椅（參考小島露天放映台氛圍）
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x8f623c, roughness: 0.9, flatShading: true });
  [1.05, 1.55].forEach((bz, idx) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.75 - idx * 0.2, 0.14, 0.28), benchMat);
    bench.position.set(0, 0.22, bz);
    bench.castShadow = true;
    board.add(bench);
  });

  board.userData.isVideoBoard = true;
  group.add(board);
}

function _buildHeroMountain(group) {
  // 中央主島後方切面低多邊形山峰＋山頂觀景涼亭（營造微縮群島主角天際線）
  const mGroup = new THREE.Group();
  mGroup.position.set(-2.35, 1.88, -3.55);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x9b8f82, roughness: 0.9, flatShading: true });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.85, flatShading: true });

  const peak1 = new THREE.Mesh(new THREE.ConeGeometry(2.05, 3.6, 6), rockMat);
  peak1.position.y = 1.65;
  peak1.castShadow = true;
  peak1.receiveShadow = true;
  mGroup.add(peak1);

  const peak2 = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.35, 6), rockMat);
  peak2.position.set(1.35, 1.05, 0.35);
  peak2.castShadow = true;
  mGroup.add(peak2);

  // 山頂平台與觀景涼亭
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.16, 6), snowMat);
  deck.position.y = 3.25;
  mGroup.add(deck);

  const postMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.9 });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 5), postMat);
    p.position.set(Math.cos(a) * 0.38, 3.68, Math.sin(a) * 0.38);
    mGroup.add(p);
  }
  const gRoof = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.44, 6), new THREE.MeshStandardMaterial({ color: 0x823e30, roughness: 0.8, flatShading: true }));
  gRoof.position.y = 4.22;
  gRoof.castShadow = true;
  mGroup.add(gRoof);

  group.add(mGroup);
}

function _addChimneySmoke(group, x, y, z) {
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: softDotTexture, color: 0xf8f6f0, transparent: true, opacity: 0.45, depthWrite: false })
    );
    const s = 0.32 + i * 0.14;
    puff.scale.set(s, s, 1);
    puff.position.set(x, y + i * 0.45, z);
    puff.userData = { baseX: x, baseY: y, baseZ: z, phase: i * 0.25 };
    group.add(puff);
    smokePuffs.push(puff);
  }
}

function _buildDioramaProps(id, cfg, group) {
  const rng = mulberry32(id.charCodeAt(0) * 131 + id.length * 29);

  // 1. 圓潤闊葉灌木叢（與松樹交錯，增添自然微縮層次）
  const shrubCols = [0x4c7c59, 0x628f64, 0x3a664b];
  const shrubCount = id === 'center' ? 5 : 3;
  for (let i = 0; i < shrubCount; i++) {
    const ang = rng() * Math.PI * 2;
    const dist = cfg.radius * (0.62 + rng() * 0.18);
    const sg = new THREE.Group();
    const r1 = 0.24 + rng() * 0.12;
    const m = new THREE.MeshStandardMaterial({ color: shrubCols[i % shrubCols.length], roughness: 0.88, flatShading: true });
    const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(r1, 1), m);
    b1.position.y = r1 * 0.85;
    b1.castShadow = true;
    const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(r1 * 0.72, 1), m);
    b2.position.set(r1 * 0.65, r1 * 0.62, r1 * 0.25);
    sg.add(b1, b2);
    sg.position.set(Math.cos(ang) * dist, 1.88, Math.sin(ang) * dist);
    group.add(sg);
  }

  // 2. 暖木公園長椅（每座主題島放一張休憩長椅，增加生活感）
  const bench = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8f5f3b, roughness: 0.9, flatShading: true });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.26), wood);
  seat.position.y = 0.24;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.06), wood);
  back.position.set(0, 0.38, -0.11);
  bench.add(seat, back);
  bench.position.set(id === 'center' ? -1.45 : 1.55, 1.88, id === 'center' ? 2.65 : 1.95);
  bench.rotation.y = id === 'center' ? 0.35 : -0.45;
  group.add(bench);

  // 3. 溫暖屋簷燈串（方濟樓主迴廊與國際交流燈塔螺旋彩燈，夜間尤其迷人）
  if (id === 'center') {
    const colors = [0xffe08a, 0xff9b7a, 0x9de6d8];
    for (let i = 0; i < 9; i++) {
      const lx = -1.92 + i * 0.48;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 6, 6),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
      );
      bulb.position.set(lx, 3.16, 0.32);
      group.add(bulb);
      fairyLightMeshes.push(bulb);
    }
    // 冬季可愛小雪人
    const sm = new THREE.Group();
    sm.position.set(-2.35, 1.88, 3.35);
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 0.85 });
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), snowMat); s1.position.y = 0.22;
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), snowMat); s2.position.y = 0.54;
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 12), new THREE.MeshStandardMaterial({ color: 0xd65a4a }));
    scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.42;
    sm.add(s1, s2, scarf);
    group.add(sm);
    // 方濟樓側翼嫋嫋炊煙
    _addChimneySmoke(group, 1.65, 4.35, -1.55);
  }

  if (id === 'island-06') {
    // 燈塔螺旋暖燈串
    const colors = [0xffe08a, 0xff8c6b, 0x8be2d2];
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      const ang = t * Math.PI * 3.5;
      const rad = 0.63 - t * 0.14;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 6, 6),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
      );
      bulb.position.set(0.95 + Math.cos(ang) * rad, 2.35 + t * 2.2, -0.7 + Math.sin(ang) * rad);
      group.add(bulb);
      fairyLightMeshes.push(bulb);
    }
  }

  if (id === 'island-07' || id === 'island-10') {
    _addChimneySmoke(group, 0.65, 4.15, -0.95);
  }
}

function _buildIslandEmblem(id, cfg, group) {
  // 各島專屬「去背透明底」院徽／學程徽章立碑（支援於 site/assets/logos/<id>.png 放入官方去背 PNG 自動替換）
  const pillar = new THREE.Group();
  const px = id === 'center' ? -3.25 : -1.95;
  const pz = id === 'center' ? 1.85 : 1.85;
  pillar.position.set(px, 1.88, pz);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.4, 0.42, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9cbb4, roughness: 0.85, flatShading: true })
  );
  plinth.position.y = 0.21;
  plinth.castShadow = true;
  pillar.add(plinth);

  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // 透明背景上的建築感圓形盾徽（無任何白底外框）
  const color = cfg.color || '#1e5f53';
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#efe5d0';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(128, 128, 92, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(239, 229, 208, 0.65)';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fbf7ee';
  ctx.font = 'bold 48px "Inter", "Noto Sans TC", sans-serif';
  ctx.fillText(cfg.code || cfg.num, 128, 118);

  ctx.fillStyle = 'rgba(251, 247, 238, 0.88)';
  ctx.font = '600 20px "Noto Sans TC", sans-serif';
  ctx.fillText('PU · IC', 128, 166);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.05 });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.32, 1.32, 1);
  sprite.position.set(0, 1.18, 0);
  sprite.userData.islandId = id;
  pillar.add(sprite);
  group.add(pillar);
}

function _initDriftBottles() {
  driftBottleGroup = new THREE.Group();
  scene.add(driftBottleGroup);
  updateDriftBottles([]);
}

function _makeBottleMesh(entry, idx, total) {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x8ad6cf,
    roughness: 0.16,
    metalness: 0.1,
    transparent: true,
    opacity: 0.78
  });
  const corkMat = new THREE.MeshStandardMaterial({ color: 0xb57c48, roughness: 0.92 });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xf7eed8, roughness: 0.85 });

  // 橫漂海面的玻璃瓶身 + 瓶頸 + 軟木塞 + 內部捲紙
  const bottleInner = new THREE.Group();
  bottleInner.rotation.z = Math.PI / 2 - 0.24;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.78, 8), glassMat);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.28, 8), glassMat);
  neck.position.y = 0.52;
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.16, 6), corkMat);
  cork.position.y = 0.68;
  const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.48, 6), paperMat);
  scroll.position.y = 0.02;
  bottleInner.add(body, neck, cork, scroll);
  g.add(bottleInner);

  // 若為真實訪客永久漂流信，於瓶身上方顯示小巧浮標署名（未連線時不偽造假名）
  if (entry && entry.name) {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 64;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgba(251, 249, 245, 0.92)';
    ctx.beginPath();
    ctx.roundRect(12, 10, 232, 44, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30, 95, 83, 0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1d2a2f';
    ctx.font = '600 22px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(entry.name).slice(0, 10), 128, 33);
    const tagTex = new THREE.CanvasTexture(cv);
    tagTex.colorSpace = THREE.SRGBColorSpace;
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex, transparent: true }));
    tag.scale.set(2.1, 0.52, 1);
    tag.position.set(0, 0.95, 0);
    g.add(tag);
  }

  // 均勻分布於外海航道間（避開島嶼與橋梁）
  const angle = (idx / Math.max(1, total)) * Math.PI * 2 + 0.45;
  const rad = 11.5 + (idx % 3) * 1.4;
  g.position.set(Math.cos(angle) * rad, 0.04, Math.sin(angle) * rad);
  g.userData.isDriftBottle = true;
  g.userData.bottleEntry = entry || null;
  g.userData.phase = idx * 1.37;
  g.userData.baseAngle = angle;
  g.userData.rad = rad;
  g.traverse(ch => {
    ch.userData.isDriftBottle = true;
    ch.userData.bottleEntry = entry || null;
  });
  return g;
}

function updateDriftBottles(entries = []) {
  if (!driftBottleGroup) return;
  while (driftBottleGroup.children.length) {
    driftBottleGroup.remove(driftBottleGroup.children[0]);
  }
  driftBottles = [];

  const list = Array.isArray(entries) && entries.length > 0
    ? entries.slice(0, 24)
    : [null, null, null]; // 尚未連線或尚無留言時，僅放 3 個無署名裝飾漂流瓶，絕不偽造假訪客

  list.forEach((entry, idx) => {
    const b = _makeBottleMesh(entry, idx, list.length);
    driftBottleGroup.add(b);
    driftBottles.push(b);
  });
}

function _buildBridges() {
  // 依「S 型海峽航道」串聯各聚落：北嶺高架雙碩士橋、東翼三學士彎月海灣橋、西岸燈塔角與南岸高中探索港
  const pairs = [
    ['center', 'island-04'],
    ['center', 'island-05'],
    ['island-04', 'island-05'],
    ['center', 'island-01'],
    ['island-01', 'island-02'],
    ['island-02', 'island-03'],
    ['island-03', 'island-09'],
    ['center', 'island-08'],
    ['island-08', 'island-09'],
    ['island-08', 'island-10'],
    ['island-10', 'island-07'],
    ['island-07', 'island-06'],
    ['island-06', 'island-04'],
    ['island-07', 'weather'],
  ];
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9e7b56, roughness: 0.9, flatShading: true });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x6e5135, roughness: 0.92 });

  pairs.forEach(([aId, bId]) => {
    const a = ISLAND_CONFIG[aId];
    const b = ISLAND_CONFIG[bId];
    if (!a || !b) return;
    const ay = 0.5 + (a.elev || 0) * 0.72;
    const by = 0.5 + (b.elev || 0) * 0.72;
    const start = new THREE.Vector3(a.x, ay, a.z);
    const end = new THREE.Vector3(b.x, by, b.z);
    const dir = end.clone().sub(start);
    const len = Math.max(1.2, dir.length() - a.radius * 0.84 - b.radius * 0.84);
    const mid = start.clone().addScaledVector(dir.clone().normalize(), a.radius * 0.84 + len / 2);

    const bGroup = new THREE.Group();
    bGroup.position.copy(mid);
    bGroup.lookAt(end);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.16, len), woodMat);
    deck.receiveShadow = true;
    deck.castShadow = true;
    bGroup.add(deck);

    for (const sx of [-0.57, 0.57]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, len), railMat);
      rail.position.set(sx, 0.4, 0);
      bGroup.add(rail);
      const postCount = Math.max(2, Math.floor(len / 2.6));
      for (let i = 0; i <= postCount; i++) {
        const pz = -len / 2 + (i / postCount) * len;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.07), railMat);
        post.position.set(sx, 0.22, pz);
        bGroup.add(post);
      }
    }

    scene.add(bGroup);
    bridgeMeshes.push(bGroup);
  });
}

function _buildLabel(id, cfg, group) {
  const div = document.createElement('div');
  div.className = 'island-label';
  div.setAttribute('data-island', id);
  div.setAttribute('role', 'button');
  div.setAttribute('tabindex', '0');

  const numSpan = document.createElement('span');
  numSpan.className = 'label-num';
  numSpan.textContent = cfg.num;
  const nameSpan = document.createElement('span');
  nameSpan.className = 'label-name';
  nameSpan.textContent = cfg.short || cfg.name;
  div.append(numSpan, nameSpan);

  const trigger = (e) => {
    e.stopPropagation();
    if (_islandClickCb) _islandClickCb(id);
    flyToIsland(id);
  };
  div.addEventListener('click', trigger);
  div.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      trigger(e);
    }
  });

  const label = new CSS2DObject(div);
  label.position.set(0, cfg.labelY || 6.0, 0);
  group.add(label);
}

function _applyTimeImmediate(mode) {
  _resolvedTime = mode;
  const s = TIME_SETTINGS[mode] || TIME_SETTINGS.day;
  _currentVisuals = {
    dirColor: new THREE.Color(s.dirColor),
    dirIntensity: s.dirIntensity,
    dirPos: new THREE.Vector3(...s.dirPos),
    hemiSky: new THREE.Color(s.hemiSky),
    hemiGnd: new THREE.Color(s.hemiGnd),
    hemiIntensity: s.hemiIntensity,
    ambientColor: new THREE.Color(s.ambientColor),
    ambientIntensity: s.ambientIntensity,
    skyTop: new THREE.Color(s.skyTop),
    skyBot: new THREE.Color(s.skyBot),
    fogColor: new THREE.Color(s.fogColor),
    oceanColor: new THREE.Color(s.oceanColor),
    nightFactor: s.nightFactor,
    starsOpacity: s.starsOpacity,
  };
  _syncVisuals(_currentVisuals);
}

function _syncVisuals(v) {
  dirLight.color.copy(v.dirColor);
  dirLight.intensity = v.dirIntensity;
  dirLight.position.copy(v.dirPos);
  hemiLight.color.copy(v.hemiSky);
  hemiLight.groundColor.copy(v.hemiGnd);
  hemiLight.intensity = v.hemiIntensity;
  ambientLight.color.copy(v.ambientColor);
  ambientLight.intensity = v.ambientIntensity;
  skyUniforms.topColor.value.copy(v.skyTop);
  skyUniforms.bottomColor.value.copy(v.skyBot);
  scene.fog.color.copy(v.fogColor);
  oceanMesh.material.color.copy(v.oceanColor);

  const nf = v.nightFactor;
  starParticles.material.opacity = v.starsOpacity;
  starParticles.visible = v.starsOpacity > 0.02;
  sunMesh.visible = nf < 0.7;
  moonMesh.visible = nf > 0.25;
  centralPointLight.intensity = nf > 0.3 ? (nf - 0.3) * 6.5 : 0;

  if (rainbowMesh) {
    rainbowMesh.visible = nf < 0.65;
    rainbowMesh.children.forEach(c => {
      c.material.opacity = Math.max(0, 0.38 * (1 - nf * 1.4));
    });
  }

  const lit = nf > 0.32;
  windowMeshes.forEach(w => w.material.color.setHex(lit ? 0xffd584 : 0x3b4d5e));
  lampBulbs.forEach(b => b.material.color.setHex(lit ? 0xffe49e : 0xdfe4e8));
  marketLanterns.forEach(b => b.material.color.setHex(lit ? 0xffcf78 : 0xede3d2));
  lampHalos.forEach(h => {
    h.material.opacity = lit ? Math.min(0.85, (nf - 0.2) * 1.1) : 0;
  });
  if (auroraMesh) {
    auroraMesh.visible = nf > 0.35;
    auroraMesh.material.opacity = nf > 0.35 ? Math.min(0.52, (nf - 0.35) * 0.8) : 0;
  }
}

function setTimeOfDay(mode) {
  _timeMode = mode;
  let targetKey = mode;
  if (mode === 'realtime') {
    const hr = new Date().getHours();
    targetKey = (hr >= 6 && hr < 16) ? 'day' : (hr >= 16 && hr < 19) ? 'dusk' : 'night';
  } else if (mode === 'auto') {
    targetKey = _resolvedTime;
  }
  const s = TIME_SETTINGS[targetKey] || TIME_SETTINGS.day;
  _resolvedTime = targetKey;
  _transitionFrom = {
    dirColor: _currentVisuals.dirColor.clone(),
    dirIntensity: _currentVisuals.dirIntensity,
    dirPos: _currentVisuals.dirPos.clone(),
    hemiSky: _currentVisuals.hemiSky.clone(),
    hemiGnd: _currentVisuals.hemiGnd.clone(),
    hemiIntensity: _currentVisuals.hemiIntensity,
    ambientColor: _currentVisuals.ambientColor.clone(),
    ambientIntensity: _currentVisuals.ambientIntensity,
    skyTop: _currentVisuals.skyTop.clone(),
    skyBot: _currentVisuals.skyBot.clone(),
    fogColor: _currentVisuals.fogColor.clone(),
    oceanColor: _currentVisuals.oceanColor.clone(),
    nightFactor: _currentVisuals.nightFactor,
    starsOpacity: _currentVisuals.starsOpacity,
  };
  _transitionTo = {
    dirColor: new THREE.Color(s.dirColor),
    dirIntensity: s.dirIntensity,
    dirPos: new THREE.Vector3(...s.dirPos),
    hemiSky: new THREE.Color(s.hemiSky),
    hemiGnd: new THREE.Color(s.hemiGnd),
    hemiIntensity: s.hemiIntensity,
    ambientColor: new THREE.Color(s.ambientColor),
    ambientIntensity: s.ambientIntensity,
    skyTop: new THREE.Color(s.skyTop),
    skyBot: new THREE.Color(s.skyBot),
    fogColor: new THREE.Color(s.fogColor),
    oceanColor: new THREE.Color(s.oceanColor),
    nightFactor: s.nightFactor,
    starsOpacity: s.starsOpacity,
  };
  _transitionProgress = _reducedMotion ? 1 : 0;
  if (_reducedMotion) {
    _currentVisuals = _transitionTo;
    _syncVisuals(_currentVisuals);
  }
}

function getTimeMode() { return _timeMode; }
function getResolvedTime() { return _resolvedTime; }
function getScene() { return scene; }
function getCamera() { return camera; }
function getRenderer() { return renderer; }
function getIslandIds() { return [...ISLAND_IDS]; }
function getIslandConfig() { return ISLAND_CONFIG; }
function getIslandMesh(id) { return islandMeshes[id] || null; }
function getIslandPosition(id) { return islandPositions[id] ? islandPositions[id].clone() : new THREE.Vector3(); }
function onIslandClick(cb) { _islandClickCb = cb; }

function flyToIsland(id, onComplete) {
  const cfg = ISLAND_CONFIG[id];
  if (!cfg) return;
  _introActive = false;
  _cinematicLocked = true;
  _currentIslandId = id;
  const dist = id === 'center' ? 14 : id === 'weather' ? 10 : 12.5;
  const elev = cfg.elev || 0;
  const target = new THREE.Vector3(cfg.x, 2.2 + elev, cfg.z);
  const pos = new THREE.Vector3(cfg.x + (id === 'weather' ? 4 : -2.5), 9.0 + elev, cfg.z + dist);

  if (_reducedMotion) {
    camera.position.copy(pos);
    controls.target.copy(target);
    controls.update();
    _cinematicLocked = false;
    if (onComplete) onComplete();
    return;
  }

  _flyActive = true;
  _flyElapsed = 0;
  _flyDuration = window.innerWidth < 720 ? 1.15 : 1.65;
  _flyFromPos.copy(camera.position);
  _flyFromTarget.copy(controls.target);
  _flyToPos.copy(pos);
  _flyToTarget.copy(target);
  _flyOnComplete = onComplete || null;
  controls.enabled = false;
}

function flyToPreset(presetId) {
  const presets = {
    overview:  { pos: OVERVIEW_POS.clone(), target: OVERVIEW_TARGET.clone() },
    francis:   { pos: new THREE.Vector3(-4.5, 11.2, 16.5), target: new THREE.Vector3(-2.0, 2.8, 0.8) },
    masters:   { pos: new THREE.Vector3(-4.5, 14.5, -2.5), target: new THREE.Vector3(-4.5, 3.2, -20.2) },
    bachelors: { pos: new THREE.Vector3(36.0, 14.5, 14.0), target: new THREE.Vector3(19.5, 2.4, 2.5) },
    harbor:    { pos: new THREE.Vector3(-34.5, 12.8, 22.0), target: new THREE.Vector3(-21.5, 2.2, 4.5) },
  };
  const p = presets[presetId] || presets.overview;
  _introActive = false;
  _cinematicLocked = true;
  if (_reducedMotion) {
    camera.position.copy(p.pos);
    controls.target.copy(p.target);
    controls.update();
    _cinematicLocked = false;
    return;
  }
  _flyActive = true;
  _flyElapsed = 0;
  _flyDuration = 1.45;
  _flyFromPos.copy(camera.position);
  _flyFromTarget.copy(controls.target);
  _flyToPos.copy(p.pos);
  _flyToTarget.copy(p.target);
  _flyOnComplete = null;
  controls.enabled = false;
}

function returnToOverview() {
  _currentIslandId = null;
  if (_reducedMotion) {
    camera.position.copy(OVERVIEW_POS);
    controls.target.copy(OVERVIEW_TARGET);
    controls.update();
    controls.enabled = true;
    return;
  }
  _flyActive = true;
  _flyElapsed = 0;
  _flyDuration = 1.25;
  _flyFromPos.copy(camera.position);
  _flyFromTarget.copy(controls.target);
  _flyToPos.copy(OVERVIEW_POS);
  _flyToTarget.copy(OVERVIEW_TARGET);
  _flyOnComplete = null;
  controls.enabled = false;
}

function startCinematicIntro(onComplete) {
  if (_reducedMotion) {
    camera.position.copy(OVERVIEW_POS);
    controls.target.copy(OVERVIEW_TARGET);
    controls.update();
    if (onComplete) onComplete();
    return;
  }
  _introActive = true;
  _introElapsed = 0;
  _introOnComplete = onComplete || null;
  _cinematicLocked = true;
  controls.enabled = false;
}

function skipIntro() {
  if (!_introActive && !_flyActive) return;
  _introActive = false;
  _flyActive = false;
  _cinematicLocked = false;
  camera.position.copy(OVERVIEW_POS);
  controls.target.copy(OVERVIEW_TARGET);
  controls.enabled = true;
  controls.update();
  if (_introOnComplete) { const cb = _introOnComplete; _introOnComplete = null; cb(); }
}

function enableLowQuality(low) {
  _lowQuality = !!low;
  if (renderer) {
    renderer.shadowMap.enabled = !_lowQuality;
    renderer.setPixelRatio(_lowQuality ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  }
  if (snowParticles) snowParticles.visible = !_lowQuality && !_reducedMotion;
}

function setReducedMotion(val) {
  _reducedMotion = !!val;
  if (snowParticles) snowParticles.visible = !_reducedMotion && !_lowQuality;
}

function _onResize() {
  if (!renderer || !camera) return;
  const w = _canvas.clientWidth || window.innerWidth;
  const h = _canvas.clientHeight || window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  labelRenderer.setSize(w, h);
}

const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();
function _onCanvasClick(e) {
  if (_introActive) { skipIntro(); return; }
  const rect = _canvas.getBoundingClientRect();
  _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  _raycaster.setFromCamera(_pointer, camera);
  const tops = Object.values(islandMeshes).filter(Boolean);
  const hits = _raycaster.intersectObjects(tops, false);
  if (hits.length > 0) {
    const id = hits[0].object.userData.islandId;
    if (id) {
      if (_islandClickCb) _islandClickCb(id);
      flyToIsland(id);
    }
  }
}

let _elapsedTime = 0;
function tick(dt) {
  _elapsedTime += dt;

  // 時間自動循環
  if (_timeMode === 'auto' && !_reducedMotion) {
    _autoTimer += dt;
    const cycle = (_autoTimer % 150) / 150;
    const next = cycle < 0.48 ? 'day' : cycle < 0.68 ? 'dusk' : 'night';
    if (next !== _resolvedTime) setTimeOfDay('auto'), (_resolvedTime = next);
  }

  // 光影平滑插值
  if (_transitionProgress < 1 && _transitionFrom && _transitionTo) {
    _transitionProgress = Math.min(1, _transitionProgress + dt * 0.55);
    const e = easeInOutCubic(_transitionProgress);
    _currentVisuals.dirColor.copy(_transitionFrom.dirColor).lerp(_transitionTo.dirColor, e);
    _currentVisuals.dirIntensity = THREE.MathUtils.lerp(_transitionFrom.dirIntensity, _transitionTo.dirIntensity, e);
    _currentVisuals.dirPos.lerpVectors(_transitionFrom.dirPos, _transitionTo.dirPos, e);
    _currentVisuals.hemiSky.copy(_transitionFrom.hemiSky).lerp(_transitionTo.hemiSky, e);
    _currentVisuals.hemiGnd.copy(_transitionFrom.hemiGnd).lerp(_transitionTo.hemiGnd, e);
    _currentVisuals.hemiIntensity = THREE.MathUtils.lerp(_transitionFrom.hemiIntensity, _transitionTo.hemiIntensity, e);
    _currentVisuals.ambientColor.copy(_transitionFrom.ambientColor).lerp(_transitionTo.ambientColor, e);
    _currentVisuals.ambientIntensity = THREE.MathUtils.lerp(_transitionFrom.ambientIntensity, _transitionTo.ambientIntensity, e);
    _currentVisuals.skyTop.copy(_transitionFrom.skyTop).lerp(_transitionTo.skyTop, e);
    _currentVisuals.skyBot.copy(_transitionFrom.skyBot).lerp(_transitionTo.skyBot, e);
    _currentVisuals.fogColor.copy(_transitionFrom.fogColor).lerp(_transitionTo.fogColor, e);
    _currentVisuals.oceanColor.copy(_transitionFrom.oceanColor).lerp(_transitionTo.oceanColor, e);
    _currentVisuals.nightFactor = THREE.MathUtils.lerp(_transitionFrom.nightFactor, _transitionTo.nightFactor, e);
    _currentVisuals.starsOpacity = THREE.MathUtils.lerp(_transitionFrom.starsOpacity, _transitionTo.starsOpacity, e);
    _syncVisuals(_currentVisuals);
  }

  // 電影史詩開場運鏡（4.6 秒）
  if (_introActive) {
    const dur = window.innerWidth < 720 ? 3.2 : 4.6;
    _introElapsed += dt;
    const t = Math.min(1, _introElapsed / dur);
    const e = easeInOutCubic(t);
    const ang = THREE.MathUtils.lerp(Math.PI * 0.82, 0, e);
    const rad = THREE.MathUtils.lerp(66, OVERVIEW_POS.z, e);
    const y = THREE.MathUtils.lerp(36, OVERVIEW_POS.y, e) + Math.sin(t * Math.PI) * 4;
    camera.position.set(Math.sin(ang) * rad, y, Math.cos(ang) * rad);
    camera.lookAt(OVERVIEW_TARGET);
    if (t >= 1) {
      _introActive = false;
      _cinematicLocked = false;
      controls.target.copy(OVERVIEW_TARGET);
      controls.enabled = true;
      controls.update();
      if (_introOnComplete) { const cb = _introOnComplete; _introOnComplete = null; cb(); }
    }
  } else if (_flyActive) {
    _flyElapsed += dt;
    const t = Math.min(1, _flyElapsed / _flyDuration);
    const e = easeInOutCubic(t);
    camera.position.lerpVectors(_flyFromPos, _flyToPos, e);
    camera.position.y += Math.sin(t * Math.PI) * 4.2;
    controls.target.lerpVectors(_flyFromTarget, _flyToTarget, e);
    camera.lookAt(controls.target);
    if (t >= 1) {
      _flyActive = false;
      _cinematicLocked = false;
      controls.enabled = true;
      controls.update();
      if (_flyOnComplete) { const cb = _flyOnComplete; _flyOnComplete = null; cb(); }
    }
  } else if (controls.enabled) {
    controls.update();
  }

  if (!_reducedMotion) {
    // 海浪柔緩起伏
    if (oceanMesh) {
      const pos = oceanMesh.geometry.attributes.position;
      const origY = oceanMesh.geometry.userData.origY;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        pos.setY(i, origY[i] + Math.sin(x * 0.08 + _elapsedTime * 0.9) * 0.14 + Math.cos(z * 0.07 + _elapsedTime * 0.7) * 0.12);
      }
      pos.needsUpdate = true;
    }

    // 浪花圈脈動
    waveRings.forEach(r => {
      const s = 1 + (Math.sin(_elapsedTime * 1.4 + r.userData.phase) * 0.5 + 0.5) * 0.12;
      r.scale.set(s, s, 1);
      r.material.opacity = 0.42 - (s - 1) * 1.8;
    });

    // 冰山輕浮
    icebergMeshes.forEach(m => {
      m.position.y = m.userData.baseY + Math.sin(_elapsedTime * 0.8 + m.userData.floatPhase) * 0.12;
    });

    // 飄雪（避開緊貼鏡頭造成大白塊）
    if (snowParticles && snowParticles.visible) {
      const arr = snowParticles.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] -= dt * 1.1;
        arr[i] += Math.sin(_elapsedTime * 0.6 + i) * dt * 0.2;
        if (arr[i + 1] < 0.5) {
          arr[i + 1] = 28;
          arr[i] = (Math.random() - 0.5) * 74;
          arr[i + 2] = (Math.random() - 0.5) * 74;
        }
      }
      snowParticles.geometry.attributes.position.needsUpdate = true;
    }

    // 風車轉動
    windmillBlades.forEach(b => { b.rotation.z -= dt * 1.15; });

    // 新子島動態機關：地球儀、GMET 稜鏡、燈塔光束、營火、互動機器人、海面漂流信
    if (globeSculpture) globeSculpture.rotation.y += dt * 0.6;
    if (gmetPrism) {
      gmetPrism.rotation.y += dt * 0.75;
      gmetPrism.position.y = 1.08 + Math.sin(_elapsedTime * 2.1) * 0.08;
    }
    if (lighthouseBeam) lighthouseBeam.rotation.y += dt * 0.9;
    if (campfireGlow) {
      const flicker = 0.88 + Math.sin(_elapsedTime * 11) * 0.14;
      campfireGlow.flame.scale.set(1, flicker, 1);
      campfireGlow.halo.scale.set(1.8 * flicker, 1.8 * flicker, 1);
    }
    if (techRobot) {
      techRobot.rotation.y = Math.sin(_elapsedTime * 1.2) * 0.35;
      techRobot.position.y = Math.abs(Math.sin(_elapsedTime * 2.4)) * 0.08;
    }
    driftBottles.forEach(b => {
      const ph = b.userData.phase || 0;
      b.position.y = 0.04 + Math.sin(_elapsedTime * 1.5 + ph) * 0.09;
      b.rotation.y = Math.sin(_elapsedTime * 0.45 + ph) * 0.35;
      b.rotation.x = Math.cos(_elapsedTime * 1.1 + ph) * 0.08;
    });

    // 嫋嫋上升炊煙
    smokePuffs.forEach(p => {
      const u = p.userData;
      const cycle = (_elapsedTime * 0.24 + u.phase) % 1;
      p.position.y = u.baseY + cycle * 1.9;
      p.position.x = u.baseX + Math.sin(_elapsedTime * 0.9 + u.phase * 6) * 0.16;
      const sc = 0.26 + cycle * 0.48;
      p.scale.set(sc, sc, 1);
      p.material.opacity = Math.sin(cycle * Math.PI) * 0.42;
    });

    // 淺灘微光水母呼吸律動
    underwaterGlows.forEach(g => {
      const ph = g.userData.phase || 0;
      g.material.opacity = 0.24 + (Math.sin(_elapsedTime * 1.6 + ph) * 0.5 + 0.5) * 0.3;
    });

    // 遠景熱氣球緩慢巡航
    horizonBalloons.forEach(b => {
      const u = b.userData;
      u.angle += dt * u.speed;
      b.position.x = Math.cos(u.angle) * u.rad;
      b.position.z = Math.sin(u.angle) * u.rad;
      b.position.y = u.baseY + Math.sin(_elapsedTime * 0.7 + u.phase) * 0.85;
      b.rotation.y += dt * 0.12;
    });

    // 外海雙桅帆船航行
    horizonShips.forEach(s => {
      const u = s.userData;
      u.angle += dt * u.speed;
      s.position.x = Math.cos(u.angle) * u.rad;
      s.position.z = Math.sin(u.angle) * u.rad;
      s.position.y = Math.sin(_elapsedTime * 1.2 + u.phase) * 0.08;
      s.rotation.y = -u.angle + (u.speed > 0 ? 0 : Math.PI);
      s.rotation.z = Math.sin(_elapsedTime * 1.4 + u.phase) * 0.04;
    });

    // 夜海極光緩慢波動
    if (auroraMesh && auroraMesh.visible) {
      const ap = auroraMesh.geometry.attributes.position;
      for (let i = 0; i < ap.count; i++) {
        const x = ap.getX(i);
        ap.setZ(i, Math.sin(x * 0.06 + _elapsedTime * 0.7) * 4.5);
      }
      ap.needsUpdate = true;
    }

    // 旗子飄揚
    if (flagMesh) {
      const fp = flagMesh.geometry.attributes.position;
      for (let i = 0; i < fp.count; i++) {
        const x = fp.getX(i);
        fp.setZ(i, Math.sin(x * 3.8 - _elapsedTime * 4.5) * (x + 0.57) * 0.14);
      }
      fp.needsUpdate = true;
    }

    // 噴泉粒子
    if (fountainParticles) {
      const pos = fountainParticles.geometry.attributes.position.array;
      const vel = fountainParticles.userData.vel;
      vel.forEach((v, i) => {
        v.ph = (v.ph + dt * 0.85) % 1;
        const r = v.ph * 0.55;
        pos[i * 3] = Math.cos(v.a) * r;
        pos[i * 3 + 1] = 0.72 + Math.sin(v.ph * Math.PI) * 0.85 - v.ph * 0.42;
        pos[i * 3 + 2] = Math.sin(v.a) * r;
      });
      fountainParticles.geometry.attributes.position.needsUpdate = true;
    }

    // 瀑布粒子
    if (waterfallParticles) {
      const pos = waterfallParticles.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] -= dt * 2.2;
        if (pos[i + 1] < 0) pos[i + 1] = 1.85;
      }
      waterfallParticles.geometry.attributes.position.needsUpdate = true;
    }

    // #13 互動爆發粒子動畫
    for (let i = _burstSystems.length - 1; i >= 0; i--) {
      const b = _burstSystems[i];
      b.age += dt;
      const pos = b.points.geometry.attributes.position.array;
      for (let k = 0; k < b.vels.length; k++) {
        pos[k * 3] += b.vels[k].x * dt;
        pos[k * 3 + 1] += b.vels[k].y * dt;
        pos[k * 3 + 2] += b.vels[k].z * dt;
        b.vels[k].y -= dt * 3.8;
      }
      b.points.geometry.attributes.position.needsUpdate = true;
      b.points.material.opacity = Math.max(0, 1 - b.age / 1.4);
      if (b.age >= 1.4) {
        scene.remove(b.points);
        b.points.geometry.dispose();
        b.points.material.dispose();
        _burstSystems.splice(i, 1);
      }
    }
  }

  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

// #13 互動彩紙星光爆發粒子
const _burstSystems = [];
function spawnBurstParticles(islandId) {
  try {
    if (!scene || reducedMotion) return;
  const cfg = ISLAND_CONFIG[islandId];
  if (!cfg) return;
  const count = 28;
  const positions = new Float32Array(count * 3);
  const vels = [];
  const baseY = 2.6 + (cfg.elev || 0);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = cfg.x;
    positions[i * 3 + 1] = baseY;
    positions[i * 3 + 2] = cfg.z;
    const ang = Math.random() * Math.PI * 2;
    const spd = 1.4 + Math.random() * 2.2;
    vels.push({ x: Math.cos(ang) * spd, y: 2.8 + Math.random() * 2.5, z: Math.sin(ang) * spd });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0xffd166, size: 0.34, transparent: true, opacity: 1, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  _burstSystems.push({ points: pts, vels, age: 0 });
  } catch {}
}

// #14 季節與節慶氛圍切換（snow / sakura / festive）
let _currentSeason = 'snow';
function setSeasonMode(mode = 'snow') {
  _currentSeason = mode;
  if (snowParticles && snowParticles.material) {
    if (mode === 'sakura') {
      snowParticles.material.color.setHex(0xffb7d5);
      snowParticles.material.size = 0.28;
    } else if (mode === 'festive') {
      snowParticles.material.color.setHex(0xffd76b);
      snowParticles.material.size = 0.30;
    } else {
      snowParticles.material.color.setHex(0xffffff);
      snowParticles.material.size = 0.20;
    }
  }
  if (scene && scene.fog) {
    if (mode === 'sakura') scene.fog.color.setHex(0xf2dce6);
    else if (mode === 'festive') scene.fog.color.setHex(0xf2e4cc);
    else setTimeOfDay(timeMode);
  }
  return _currentSeason;
}

// #12 01–03 學程專屬辨識地標裝飾（於場景建立後掛載）
function addDepartmentSignatureProps() {
  if (!scene) return;
  const isl1 = islandMeshes['island-01'];
  if (isl1) {
    // BIBA 貿易羅盤地球儀
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.30, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.7 }));
    ped.position.set(1.55, 2.15, 1.35);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), new THREE.MeshStandardMaterial({ color: 0x2b7a69, roughness: 0.4 }));
    globe.position.set(1.55, 2.75, 1.35);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 20), new THREE.MeshStandardMaterial({ color: 0xd9a848, metalness: 0.5, roughness: 0.3 }));
    ring.position.set(1.55, 2.75, 1.35); ring.rotation.x = 1.1;
    isl1.add(ped, globe, ring);
  }
  const isl2 = islandMeshes['island-02'];
  if (isl2) {
    // GFLEP 雙語書塔雕塑
    const colors = [0x2d6491, 0xc95a42, 0x2a7a5c];
    colors.forEach((c, idx) => {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.72 - idx * 0.08, 0.18, 0.52 - idx * 0.06), new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 }));
      bk.position.set(-1.45, 2.02 + idx * 0.19, 1.25);
      bk.rotation.y = idx * 0.32;
      isl2.add(bk);
    });
  }
  const isl3 = islandMeshes['island-03'];
  if (isl3) {
    // IMITA 攝影棚三腳架電影機
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: 0.45 });
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.30, 0.54), dark);
    camBody.position.set(1.45, 2.65, 1.15);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0x7aa9c4, metalness: 0.5, roughness: 0.25 }));
    lens.rotation.x = Math.PI / 2; lens.position.set(1.45, 2.65, 1.50);
    const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.34, 0.72, 3), dark);
    tripod.position.set(1.45, 2.24, 1.15);
    isl3.add(camBody, lens, tripod);
  }
}

function dispose() {
  window.removeEventListener('resize', _onResize);
  if (renderer) renderer.dispose();
}

export {
  init,
  getScene, getCamera, getRenderer,
  flyToIsland,
  flyToPreset,
  returnToOverview,
  setTimeOfDay,
  getTimeMode,
  getResolvedTime,
  getIslandMesh,
  getIslandPosition,
  getIslandConfig,
  startCinematicIntro,
  skipIntro,
  onIslandClick,
  enableLowQuality,
  setReducedMotion,
  getIslandIds,
  updateDriftBottles,
  spawnBurstParticles,
  setSeasonMode,
  addDepartmentSignatureProps,
  tick,
  dispose,
};
