// 球場尺寸（公尺）。M1 用 5 人制小場，M2 換成 105 x 68 標準場。
// 原點在中圈，長邊沿 Z 軸，主隊進攻方向是 +Z。
export const PITCH = {
  length: 50,
  width: 32,
  lineWidth: 0.12,
  centerCircleRadius: 5,
  penaltyAreaDepth: 8,
  penaltyAreaWidth: 16,
  goal: { width: 5, height: 2, depth: 1.5, postRadius: 0.06 },
  runoff: 4, // 場外緩衝區
};
