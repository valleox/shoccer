import { CONTROLS } from '../config/controls.js';
import { bus } from './eventBus.js';

// 把鍵盤和滑鼠事件轉成「動作」。邏輯層只呼叫 isDown / wasPressed。
export class Input {
  #down = new Set(); // 目前按住的鍵（code）
  #pressedThisFrame = new Set(); // 這一幀剛按下的動作
  #mouse = { x: 0, y: 0 };
  #keyToActions = new Map();

  constructor(element) {
    this.element = element;
    for (const [action, keys] of Object.entries(CONTROLS)) {
      for (const key of keys) {
        if (!this.#keyToActions.has(key)) this.#keyToActions.set(key, []);
        this.#keyToActions.get(key).push(action);
      }
    }

    window.addEventListener('keydown', (e) => {
      if (this.#keyToActions.has(e.code) && this.locked) e.preventDefault();
      if (e.repeat) return;
      this.#press(e.code);
    });
    window.addEventListener('keyup', (e) => this.#release(e.code));
    element.addEventListener('mousedown', (e) => this.#press(`Mouse${e.button}`));
    window.addEventListener('mouseup', (e) => this.#release(`Mouse${e.button}`));
    element.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('mousemove', (e) => {
      if (!this.locked) return;
      this.#mouse.x += e.movementX;
      this.#mouse.y += e.movementY;
    });
    // 視窗失焦時放開所有鍵，避免卡鍵
    window.addEventListener('blur', () => {
      for (const code of [...this.#down]) this.#release(code);
    });
  }

  get locked() {
    return document.pointerLockElement === this.element;
  }

  requestLock() {
    this.element.requestPointerLock?.();
  }

  isDown(action) {
    const keys = CONTROLS[action] ?? [];
    return keys.some((k) => this.#down.has(k));
  }

  wasPressed(action) {
    return this.#pressedThisFrame.has(action);
  }

  consumeMouseDelta() {
    const delta = { ...this.#mouse };
    this.#mouse.x = 0;
    this.#mouse.y = 0;
    return delta;
  }

  endFrame() {
    this.#pressedThisFrame.clear();
  }

  #press(code) {
    if (this.#down.has(code)) return;
    this.#down.add(code);
    for (const action of this.#keyToActions.get(code) ?? []) {
      this.#pressedThisFrame.add(action);
      bus.emit('input:action', { action, pressed: true });
    }
  }

  #release(code) {
    if (!this.#down.delete(code)) return;
    for (const action of this.#keyToActions.get(code) ?? []) {
      bus.emit('input:action', { action, pressed: false });
    }
  }
}
