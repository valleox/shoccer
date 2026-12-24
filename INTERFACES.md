# INTERFACES.md — 模塊接口約定

> 這裡寫的接口是三方共同遵守的合約。實現可以改，接口不能私自改。
> 要改接口：在 PR 描述裡提出，隊長同意後更新本文件。
> 標記 ✅ 的已在 `main` 實現，🔲 的待實現。

## 1. EventBus（`src/core/eventBus.js`）✅

```js
import { bus } from './core/eventBus.js';
bus.on(eventName, handler)   // 回傳取消訂閱的函數
bus.off(eventName, handler)
bus.emit(eventName, payload)
```

### 事件清單
| 事件 | payload | 發出者 |
|---|---|---|
| `input:action` | `{ action, pressed }` | Input |
| `player:shoulderCheck` | `{ active: boolean }` | 玩家控制器 |
| `ball:touched` | `{ by: playerId, type: 'dribble'\|'pass'\|'shot'\|'skill' }` | Ball ✅ |
| `ball:outOfPlay` | `{ position, lastTouchBy, kind: 'throwIn'\|'goalKick'\|'corner' }` | 比賽規則 🔲 |
| `match:goal` | `{ team: 'home'\|'away', scorer: playerId }` | 比賽規則 🔲 |
| `match:clock` | `{ gameMinute, half }` | GameClock 🔲 |
| `match:phase` | `{ phase: 'kickoff'\|'play'\|'halftime'\|'fulltime' }` | 比賽流程 🔲 |
| `skill:used` | `{ skillId, success: boolean }` | 技能系統 🔲 |

## 2. Input（`src/core/input.js`）✅

按鍵對應寫在 `src/config/controls.js`，邏輯只認「動作名」，不認按鍵。

```js
input.isDown(action)        // 該動作目前是否按住
input.wasPressed(action)    // 這一幀剛按下（每幀結束時清空）
input.consumeMouseDelta()   // 取得並清空滑鼠位移 { x, y }
input.endFrame()            // 由主循環在每幀最後呼叫
```

動作名：`forward` `back` `left` `right` `sprint` `pass` `shoot` `skill1` `skill2` `shoulderCheck` `cut`

## 3. 玩家控制器（`src/player/firstPersonController.js`）✅ 部分

```js
const player = new FirstPersonController(camera, input, { id: 'player' });
player.update(dt)
player.position        // THREE.Vector3（腳底位置）
player.velocity        // THREE.Vector3
player.facing          // THREE.Vector3，水平面上的單位向量（身體朝向，不含觀察後方的轉頭）
player.stamina         // 0–1 🔲
player.isShoulderChecking
player.scanCount       // 本場觀察後方次數
```

## 4. Ball（`src/ball/ball.js`）✅（T-002，PR #1）

```js
const ball = new Ball(scene);
ball.update(dt)
ball.position          // THREE.Vector3（球心）
ball.velocity          // THREE.Vector3
ball.spin              // THREE.Vector3（角速度，用於弧線）
ball.owner             // playerId | null（帶球中的球員）
ball.kick({ by, direction, power, lift, curl, type })
//   direction: 水平單位向量；power: 0–1；lift: 0–1；type 見 ball:touched
//   curl: -1–1。正值 = 從上往下看逆時針偏轉 = 從踢球者的角度往左彎；負值往右彎
ball.attachTo(playerId, getFootPosition)   // 進入帶球狀態
ball.release()
ball.reset(position)
```

物理要求：重力、空氣阻力、草地滾動摩擦、地面反彈（係數可調）、碰撞球門柱和橫樑、旋轉造成的弧線（Magnus 效應，簡化即可）。所有係數放 `src/config/physics.js`。

## 5. 技能系統（`src/skills/`）🔲 — 隊長負責（T-005）

```js
// 每個技能是一個定義物件
export default {
  id: 'roulette',
  name: '馬賽迴旋',
  staminaCost: 0.08,
  duration: 0.9,            // 秒
  cooldown: 3,
  baseSuccess: 0.7,         // 再按能力值和時機修正
  cameraMode: 'overShoulder',
  // 技能期間每幀呼叫，負責移動球員和球
  update(ctx, t) {},        // ctx: { player, ball, dt }，t: 0–1 的進度
};

skillSystem.equip(slot /* 0|1 */, skillId)
skillSystem.tryUse(slot)    // 回傳 boolean
```

## 6. GameClock（`src/match/gameClock.js`）🔲 — 指派 Codex（T-007）

```js
const clock = new GameClock({ realMinutes: 10 });  // 真實 10 分鐘 = 90 比賽分鐘
clock.update(dt)
clock.gameMinute       // 0–90+（含補時）
clock.half             // 1 | 2
clock.running
clock.pause() / clock.resume()
```

## 7. 球場（`src/match/pitch.js`）✅

```js
const pitch = createPitch(scene, PITCH)    // PITCH 來自 src/config/pitch.js
pitch.isInside(x, z)
pitch.goals            // [{ team, center: Vector3, width, height }]
```
