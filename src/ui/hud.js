import { bus } from '../core/eventBus.js';

// 骨架版 HUD：開始畫面、準星、觀察後方提示、操作說明。T-008 會擴充。
export function createHud(root, { onStart }) {
  root.insertAdjacentHTML(
    'beforeend',
    `
    <div class="hud">
      <div class="crosshair"></div>
      <div class="scoreboard">上海浦江 FC　0 – 0　客隊　<span class="clock">0'</span></div>
      <div class="scan-indicator">觀察後方 ↻</div>
      <div class="scan-count">觀察次數：<b>0</b></div>
      <div class="skills">
        <div class="skill"><kbd>Q</kbd><span>馬賽迴旋</span></div>
        <div class="skill"><kbd>E</kbd><span>彩虹過人</span></div>
      </div>
    </div>
    <div class="start-screen">
      <h1>SHOCCER</h1>
      <p class="subtitle">原型 0.1 · 5 人制球場</p>
      <button class="start-btn">點擊開始</button>
      <table class="controls">
        <tr><td><kbd>W A S D</kbd></td><td>移動</td></tr>
        <tr><td><kbd>Shift</kbd></td><td>衝刺</td></tr>
        <tr><td><kbd>Ctrl</kbd></td><td>急停</td></tr>
        <tr><td><kbd>滑鼠</kbd></td><td>視角</td></tr>
        <tr><td><kbd>V</kbd>（按住）</td><td>觀察後方</td></tr>
        <tr><td><kbd>左鍵</kbd> / <kbd>右鍵</kbd></td><td>傳球 / 射門（開發中）</td></tr>
        <tr><td><kbd>Q</kbd> / <kbd>E</kbd></td><td>技能（開發中）</td></tr>
        <tr><td><kbd>Esc</kbd></td><td>暫停</td></tr>
      </table>
    </div>
  `,
  );

  const start = root.querySelector('.start-screen');
  const scanIndicator = root.querySelector('.scan-indicator');
  const scanCount = root.querySelector('.scan-count b');
  let count = 0;
  let started = false;

  root.querySelector('.start-btn').addEventListener('click', () => {
    started = true;
    onStart();
  });

  bus.on('player:shoulderCheck', ({ active }) => {
    scanIndicator.classList.toggle('active', active);
    if (active) scanCount.textContent = String(++count);
  });

  return {
    setPaused(paused) {
      start.classList.toggle('hidden', !paused);
      start.querySelector('.start-btn').textContent = started ? '繼續' : '點擊開始';
    },
  };
}
