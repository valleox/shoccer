export const PHYSICS = {
  step: 1 / 240, // 滿力時每步移動距離小於球與門柱的半徑和
  radius: 0.11,
  gravity: 9.81,
  airDrag: 0.12,
  rollingDeceleration: 3.2,
  groundRestitution: 0.56,
  bounceThreshold: 0.45,
  frameRestitution: 0.78,
  maxSpeed: 32,
  maxElevation: Math.PI / 3,
  maxSpin: 55,
  spinDecay: 0.85,
  magnus: 0.012,
  testKick: { power: 0.72, lift: 0.22, curl: 0, type: 'shot' },
};
