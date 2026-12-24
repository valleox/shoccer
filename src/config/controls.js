// 按鍵對應：邏輯只認動作名，改按鍵只需改這裡。
// 鍵名使用 KeyboardEvent.code；滑鼠用 Mouse0（左鍵）、Mouse2（右鍵）。
export const CONTROLS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'],
  cut: ['ControlLeft', 'ControlRight'], // 急停變向
  pass: ['Mouse0'],
  shoot: ['Mouse2'],
  skill1: ['KeyQ'],
  skill2: ['KeyE'],
  shoulderCheck: ['KeyV'], // 按住觀察後方
};

export const MOUSE = {
  sensitivity: 0.0022, // 弧度 / 像素
  invertY: false,
};
