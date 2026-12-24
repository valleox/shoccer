import * as THREE from 'three';

// 建立球場：草皮（條紋）、白線、兩個球門。接口見 INTERFACES.md 第 7 節。
export function createPitch(scene, P) {
  const group = new THREE.Group();
  group.name = 'pitch';

  // 草皮：條紋貼圖
  const totalW = P.width + P.runoff * 2;
  const totalL = P.length + P.runoff * 2;
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(totalW, totalL),
    new THREE.MeshLambertMaterial({ map: makeStripeTexture(P) }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  group.add(grass);

  // 白線
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf4f4f0 });
  const y = 0.005;
  const hw = P.width / 2;
  const hl = P.length / 2;
  const lw = P.lineWidth;
  const addRect = (x, z, w, l) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), lineMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    group.add(m);
  };
  // 邊線、底線、中線
  addRect(-hw, 0, lw, P.length + lw);
  addRect(hw, 0, lw, P.length + lw);
  addRect(0, -hl, P.width + lw, lw);
  addRect(0, hl, P.width + lw, lw);
  addRect(0, 0, P.width, lw);
  // 禁區
  for (const side of [-1, 1]) {
    const zLine = side * (hl - P.penaltyAreaDepth);
    addRect(0, zLine, P.penaltyAreaWidth, lw);
    addRect(-P.penaltyAreaWidth / 2, side * (hl - P.penaltyAreaDepth / 2), lw, P.penaltyAreaDepth);
    addRect(P.penaltyAreaWidth / 2, side * (hl - P.penaltyAreaDepth / 2), lw, P.penaltyAreaDepth);
  }
  // 中圈與中點
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(P.centerCircleRadius - lw / 2, P.centerCircleRadius + lw / 2, 64),
    lineMat,
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = y;
  group.add(ring);
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), lineMat);
  spot.rotation.x = -Math.PI / 2;
  spot.position.y = y;
  group.add(spot);

  // 球門：主隊防守 -Z 端，客隊防守 +Z 端
  const goals = [
    { team: 'home', center: new THREE.Vector3(0, 0, -hl), width: P.goal.width, height: P.goal.height },
    { team: 'away', center: new THREE.Vector3(0, 0, hl), width: P.goal.width, height: P.goal.height },
  ];
  for (const g of goals) group.add(makeGoal(P.goal, g.center.z > 0 ? 1 : -1, g.center.z));

  scene.add(group);

  return {
    group,
    goals,
    isInside: (x, z) => Math.abs(x) <= hw && Math.abs(z) <= hl,
  };
}

function makeGoal(G, side, z) {
  const goal = new THREE.Group();
  const postMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const r = G.postRadius;
  const post = new THREE.CylinderGeometry(r, r, G.height, 12);
  for (const x of [-G.width / 2, G.width / 2]) {
    const m = new THREE.Mesh(post, postMat);
    m.position.set(x, G.height / 2, 0);
    m.castShadow = true;
    goal.add(m);
  }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(r, r, G.width + r * 2, 12), postMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = G.height;
  bar.castShadow = true;
  goal.add(bar);

  // 球網：半透明線框盒
  const net = new THREE.Mesh(
    new THREE.BoxGeometry(G.width, G.height, G.depth, 10, 4, 3),
    new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.35 }),
  );
  net.position.set(0, G.height / 2, side * G.depth / 2);
  goal.add(net);

  goal.position.z = z;
  return goal;
}

function makeStripeTexture(P) {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#3f8f3a' : '#4a9c43';
    ctx.fillRect(0, (i * canvas.height) / stripes, canvas.width, canvas.height / stripes);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  return tex;
}
