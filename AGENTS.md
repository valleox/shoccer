# AGENTS.md — 給所有 AI 協作者（Codex、Claude 等）

開始任何任務前，依序讀：
1. `PROJECT.md`：遊戲概念、技術棧、目錄結構、代碼規範、協作流程
2. `INTERFACES.md`：模塊接口約定（不准私自改）
3. `TASKS.md`：找到你被指派的任務，讀它的「可改文件」和「驗收標準」

## 硬性規則
- 只改任務「可改文件」裡列出的文件。需要改別的，先在 PR 描述裡說明理由。
- 不准改 `PROJECT.md`、`INTERFACES.md`、`AGENTS.md`；要改接口，在 PR 描述裡提出。
- 分支命名 `task/T-XXX-簡短描述`，一個 PR 只做一個任務，PR 標題以任務編號開頭。
- 所有可調數值放 `src/config/`；不准用全局變量；單位是公尺、秒、弧度，Y 軸向上。
- 提交前執行 `npm run build`，必須成功。
- PR 描述裡逐條勾選驗收標準，說明怎麼測試的。

## 運行
```bash
npm install
npm run dev     # 開發伺服器
npm run build   # 建置檢查
```
