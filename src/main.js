import { Ball } from './ball/ball.js';
import { PHYSICS } from './config/physics.js';
import * as THREE from 'three';
import { PITCH } from './config/pitch.js';
import { Input } from './core/input.js';
import { createPitch } from './match/pitch.js';
import { FirstPersonController } from './player/firstPersonController.js';
import { createHud } from './ui/hud.js';

// ---------- 渲染器與場景 ----------
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: import.meta.env.DEV });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc7e8);
scene.fog = new THREE.Fog(0x9cc7e8, 120, 520);

const camera = new THREE.PerspectiveCamera(78, window.innerWidth / window.innerHeight, 0.05, 900);

// ---------- 燈光 ----------
scene.add(new THREE.HemisphereLight(0xdbeeff, 0x3d5a2a, 0.9));
const sun = new THREE.DirectionalLight(0xfff2dd, 1.6);
sun.position.set(30, 50, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 140 });
scene.add(sun);

// ---------- 球場與佈景 ----------
createPitch(scene, PITCH);
addSkyline(scene);

const ball = new Ball(scene);

// 佔位球員：讓「觀察後方」有東西可看。T-006 會換成 AI 球員
addPlaceholderPlayers(scene);

// ---------- 玩家 ----------
const input = new Input(renderer.domElement);
const player = new FirstPersonController(camera, input, {
  position: new THREE.Vector3(0, 0, -3),
  yaw: Math.PI, // 面向 +Z（進攻方向）
});

// ---------- HUD 與暫停 ----------
const hud = createHud(document.body, { onStart: () => input.requestLock() });
let paused = true;
// T-002 臨時測試鍵，正式傳射接入後移除。
window.addEventListener('keydown', (event) => {
  if (paused || event.repeat || event.code !== 'KeyK') return;
  const direction = camera.getWorldDirection(new THREE.Vector3());
  direction.setY(0).normalize();
  ball.kick({ by: player.id, direction, ...PHYSICS.testKick });
});
document.addEventListener('pointerlockchange', () => {
  paused = !input.locked;
  hud.setPaused(paused);
});
hud.setPaused(true);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- 主循環 ----------
const timer = new THREE.Timer();
function frame(time) {
  timer.update(time);
  const dt = Math.min(timer.getDelta(), 0.05);
  if (!paused) {
    player.update(dt);
    ball.update(dt);
  }
  input.endFrame();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(frame);

// 開發模式下暴露給除錯工具用（正式版不存在）
if (import.meta.env.DEV) window.__game = { scene, camera, player, renderer, frame };

// ---------- 佈景輔助 ----------
function addSkyline(scene) {
  // 遠景城市天際線（風格化方塊，暗示上海的高樓群）
  const mat = new THREE.MeshLambertMaterial({ color: 0xa9bfd4 });
  const rng = mulberry32(7);
  for (let i = 0; i < 80; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = 300 + rng() * 140;
    const h = 25 + rng() ** 2.5 * 140;
    const w = 12 + rng() * 14;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
    b.position.set(Math.cos(angle) * dist, h / 2, Math.sin(angle) * dist);
    scene.add(b);
  }
}

function addPlaceholderPlayers(scene) {
  const make = (color, x, z) => {
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.28, 1.2, 4, 10),
      new THREE.MeshLambertMaterial({ color }),
    );
    body.position.set(x, 0.88, z);
    body.castShadow = true;
    scene.add(body);
  };
  // 隊友（藍）
  [[-8, -6], [8, -6], [-5, -18], [0, -22]].forEach(([x, z]) => make(0x2f6fd6, x, z));
  // 對手（紅）
  [[-6, 4], [6, 4], [0, 10], [-3, 16], [0, 23]].forEach(([x, z]) => make(0xd64545, x, z));
}

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
