import { IcosahedronGeometry, Mesh, MeshLambertMaterial, Vector3 } from 'three';
import { PHYSICS as P } from '../config/physics.js';
import { PITCH } from '../config/pitch.js';
import { bus } from '../core/eventBus.js';
const up = new Vector3(0, 1, 0);

export class Ball {
  velocity = new Vector3();
  spin = new Vector3();
  owner = null;
  #foot = null;
  #elapsed = 0;
  #previous = new Vector3();
  #normal = new Vector3();

  constructor(scene) {
    const mesh = new Mesh(
      new IcosahedronGeometry(P.radius, 2),
      new MeshLambertMaterial({ color: 0xffffff, flatShading: true }),
    );
    mesh.castShadow = true;
    scene.add(mesh);
    this.position = mesh.position;
    this.reset(new Vector3());
  }

  reset(position) {
    this.release();
    this.#elapsed = 0;
    this.#place(position);
  }

  #place(position) {
    this.position.copy(position);
    this.position.y = Math.max(P.radius, position.y);
    this.velocity.set(0, 0, 0);
    this.spin.set(0, 0, 0);
  }

  attachTo(playerId, getFootPosition) {
    this.reset(getFootPosition());
    this.owner = playerId;
    this.#foot = getFootPosition;
    bus.emit('ball:touched', { by: playerId, type: 'dribble' });
  }

  release() {
    this.owner = null;
    this.#foot = null;
  }

  kick({ by, direction, power, lift = 0, curl = 0, type }) {
    this.release();
    const speed = power * P.maxSpeed;
    const angle = lift * P.maxElevation;
    this.velocity.set(direction.x, 0, direction.z).setLength(speed * Math.cos(angle));
    this.velocity.y = speed * Math.sin(angle);
    this.spin.set(0, curl * P.maxSpin, 0);
    bus.emit('ball:touched', { by, type });
  }

  update(dt) {
    if (this.#foot) {
      this.#place(this.#foot());
      return;
    }
    this.#elapsed += dt;
    while (this.#elapsed >= P.step) {
      this.#step(P.step);
      this.#elapsed -= P.step;
    }
  }

  #step(dt) {
    const p = this.position;
    const v = this.velocity;
    const rolling = p.y <= P.radius && v.y === 0;
    if (rolling && v.lengthSq() === 0) {
      this.spin.set(0, 0, 0);
      return;
    }

    // 簡化 Magnus 效應，繞垂直軸偏轉，不額外增加球速。
    v.applyAxisAngle(up, this.spin.y * P.magnus * dt);
    this.spin.multiplyScalar(Math.exp(-P.spinDecay * dt));
    if (rolling) {
      v.setLength(Math.max(0, v.length() - P.rollingDeceleration * dt));
    } else {
      v.multiplyScalar(Math.exp(-P.airDrag * dt));
      v.y -= P.gravity * dt;
    }
    this.#previous.copy(p);
    p.addScaledVector(v, dt);
    this.#resolveGoal();
    if (p.y <= P.radius) {
      p.y = P.radius;
      if (v.y < 0) {
        v.y *= -P.groundRestitution;
        if (v.y < P.bounceThreshold) v.y = 0;
      }
    }
  }

  #resolveGoal() {
    const p = this.position;
    const { width, height, depth, postRadius } = PITCH.goal;
    const side = Math.sign(p.z);
    const z = side * PITCH.length / 2;
    const reach = P.radius + postRadius;
    if (Math.abs(p.z) < PITCH.length / 2 - reach) return;

    // 以最近門柱及橫樑的軸線最近點計算接觸法線。
    const half = width / 2;
    if (Math.abs(p.z - z) <= reach) {
      this.#bounce(p.x < 0 ? -half : half, Math.max(0, Math.min(height, p.y)), z, reach);
      this.#bounce(Math.max(-half, Math.min(half, p.x)), height, z, reach);
    }

    // 球進門後碰到側網、頂網或後網，吸收動量再垂直落地。
    const inside = side * (p.z - z);
    // 高速射門可能一步越過網面，用上一步的位置判斷是否從網內撞上。
    const prev = this.#previous;
    if (inside <= 0 || side * (prev.z - z) > depth ||
        Math.abs(prev.x) > half || prev.y > height) return;
    if (inside >= depth - P.radius || Math.abs(p.x) >= half - P.radius || p.y >= height - P.radius) {
      p.z = z + side * Math.min(inside, depth - P.radius);
      p.x = Math.sign(p.x) * Math.min(Math.abs(p.x), half - P.radius);
      p.y = Math.min(p.y, height - P.radius);
      this.velocity.x = this.velocity.z = 0;
      this.velocity.y = Math.min(0, this.velocity.y);
      this.spin.set(0, 0, 0);
    }
  }

  #bounce(x, y, z, reach) {
    const n = this.#normal.set(this.position.x - x, this.position.y - y, this.position.z - z);
    const distance = n.length();
    if (distance >= reach || distance === 0) return;
    n.divideScalar(distance);
    this.position.addScaledVector(n, reach - distance);
    const incoming = this.velocity.dot(n);
    if (incoming < 0) this.velocity.addScaledVector(n, -(1 + P.frameRestitution) * incoming);
  }
}
