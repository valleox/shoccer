import * as THREE from 'three';
import { PLAYER } from '../config/player.js';
import { MOUSE } from '../config/controls.js';
import { PITCH } from '../config/pitch.js';
import { bus } from '../core/eventBus.js';

const UP = new THREE.Vector3(0, 1, 0);

// 第一人稱球員控制器：移動、衝刺、急停、滑鼠視角、按住觀察後方。
// 接口見 INTERFACES.md 第 3 節。
export class FirstPersonController {
  constructor(camera, input, { id = 'player', position = new THREE.Vector3(), yaw = 0 } = {}) {
    this.id = id;
    this.camera = camera;
    this.input = input;

    this.position = position.clone(); // 腳底位置
    this.velocity = new THREE.Vector3();
    this.facing = new THREE.Vector3(); // 身體朝向（水平單位向量）

    this.yaw = yaw; // 身體朝向角
    this.pitch = PLAYER.defaultPitch;
    this.headYawOffset = 0; // 觀察後方時頭部相對身體的轉角

    this.isShoulderChecking = false;
    this.scanCount = 0;
    this.stamina = 1; // T-003/M4 接入體力系統

    this._bobDistance = 0;
    this._desired = new THREE.Vector3();

    camera.rotation.order = 'YXZ';
    this.#updateFacing();
    this.#applyCamera(0);
  }

  update(dt) {
    this.#look();
    this.#shoulderCheck(dt);
    this.#move(dt);
    this.#applyCamera(dt);
  }

  #look() {
    const { x, y } = this.input.consumeMouseDelta();
    this.yaw -= x * MOUSE.sensitivity;
    const dy = (MOUSE.invertY ? -y : y) * MOUSE.sensitivity;
    // 觀察後方時鎖住俯仰，鬆開後恢復
    if (!this.isShoulderChecking) {
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy, PLAYER.pitchMin, PLAYER.pitchMax);
    }
    this.#updateFacing();
  }

  #shoulderCheck(dt) {
    const active = this.input.isDown('shoulderCheck');
    if (active !== this.isShoulderChecking) {
      this.isShoulderChecking = active;
      if (active) this.scanCount += 1;
      bus.emit('player:shoulderCheck', { active });
    }
    const cfg = PLAYER.shoulderCheck;
    const target = active ? -cfg.angle : 0; // 負值 = 向右轉頭
    const speed = cfg.angle / cfg.turnTime;
    const diff = target - this.headYawOffset;
    const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
    this.headYawOffset += step;
  }

  #move(dt) {
    const i = this.input;
    let fwd = (i.isDown('forward') ? 1 : 0) - (i.isDown('back') ? 1 : 0);
    let side = (i.isDown('right') ? 1 : 0) - (i.isDown('left') ? 1 : 0);

    const sprinting = i.isDown('sprint') && fwd > 0;
    let maxSpeed = sprinting ? PLAYER.sprintSpeed : PLAYER.jogSpeed;
    if (fwd < 0) maxSpeed *= PLAYER.backpedalFactor;
    else if (fwd === 0 && side !== 0) maxSpeed *= PLAYER.strafeFactor;

    // 期望速度（世界座標）
    const right = new THREE.Vector3().crossVectors(this.facing, UP);
    this._desired.set(0, 0, 0).addScaledVector(this.facing, fwd).addScaledVector(right, side);
    if (this._desired.lengthSq() > 0) this._desired.normalize().multiplyScalar(maxSpeed);

    const cutting = i.isDown('cut');
    if (cutting) this._desired.set(0, 0, 0);

    const accelerating = this._desired.lengthSq() > this.velocity.lengthSq();
    const rate = cutting ? PLAYER.cutDeceleration : accelerating ? PLAYER.acceleration : PLAYER.deceleration;
    const delta = this._desired.clone().sub(this.velocity);
    const maxStep = rate * dt;
    if (delta.length() > maxStep) delta.setLength(maxStep);
    this.velocity.add(delta);

    this.position.addScaledVector(this.velocity, dt);

    // 限制在球場加緩衝區範圍內
    const hx = PITCH.width / 2 + PITCH.runoff;
    const hz = PITCH.length / 2 + PITCH.runoff;
    this.position.x = THREE.MathUtils.clamp(this.position.x, -hx, hx);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -hz, hz);

    this._bobDistance += this.velocity.length() * dt;
  }

  #applyCamera() {
    const { amplitude, frequency } = PLAYER.headBob;
    const speedRatio = Math.min(this.velocity.length() / PLAYER.sprintSpeed, 1);
    const bob = Math.sin(this._bobDistance * frequency * Math.PI) * amplitude * speedRatio;

    this.camera.position.set(this.position.x, this.position.y + PLAYER.eyeHeight + bob, this.position.z);

    const checkT = Math.abs(this.headYawOffset) / PLAYER.shoulderCheck.angle;
    const pitch = THREE.MathUtils.lerp(this.pitch, PLAYER.shoulderCheck.pitch, checkT);
    this.camera.rotation.set(pitch, this.yaw + this.headYawOffset, 0);
  }

  #updateFacing() {
    this.facing.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
  }
}
