# Shoccer

第一人稱足球員生活模擬：在一座以上海為靈感的城市裡訓練、比賽、生活。

## 運行

需要 Node.js 20 以上。

```bash
npm install
npm run dev
```

打開終端顯示的網址（預設 http://localhost:5173），點「點擊開始」。

## 協作者必讀

0. [`AGENTS.md`](AGENTS.md)：AI 協作者的硬性規則
1. [`PROJECT.md`](PROJECT.md)：遊戲概念、技術棧、目錄結構、代碼規範、協作流程
2. [`INTERFACES.md`](INTERFACES.md)：模塊接口約定
3. [`TASKS.md`](TASKS.md)：任務板，認領前先看

## 目前進度

- ✅ T-001 骨架：5 人制球場、第一人稱移動與衝刺、急停、按住 `V` 觀察後方（計次）
- ✅ T-002 球的物理：重力、反彈、滾動、弧線、門柱橫樑碰撞、入網（開發用：按 `K` 試踢）
- ⬜ 帶球、傳射、技能、AI、比賽流程：見 `TASKS.md`
