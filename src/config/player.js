// 第一人稱球員的手感參數。
export const PLAYER = {
  eyeHeight: 1.72,
  jogSpeed: 5.2, // m/s
  sprintSpeed: 8.0,
  backpedalFactor: 0.55, // 後退時的速度比例
  strafeFactor: 0.75, // 橫移時的速度比例
  acceleration: 14, // m/s²
  deceleration: 18,
  cutDeceleration: 40, // 急停時的減速
  pitchMin: -1.2, // 鏡頭俯仰限制（弧度）
  pitchMax: 0.9,
  defaultPitch: -0.28, // 預設稍微低頭，看得到腳下的球
  headBob: { amplitude: 0.035, frequency: 1.9 }, // frequency：每公尺幾次

  // 觀察後方（按住 V）
  shoulderCheck: {
    angle: Math.PI * 0.85, // 轉頭角度（約 150°，從右肩往後看）
    turnTime: 0.14, // 轉過去所需秒數
    pitch: -0.1, // 轉頭時的俯仰
  },
};
