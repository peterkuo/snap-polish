# SnapPolish + Redact 專案知識庫

## 🏛️ 憲法原則（不可動底線）
- 100% 本機零伺服器影像處理：截圖與打碼永遠不上傳伺服器，也不寫入 `localStorage`。
- 防還原真像素覆寫：馬賽克（區塊均值覆寫）、模糊（雙次降採樣重繪）與純黑實心色塊（`#000000` 不透明覆寫）禁止改用 CSS filter 或可還原圖層遮罩，亦不依賴跨瀏覽器不一致的 `ctx.filter`。
- 透明背景匯出必須跳過預覽棋盤格，輸出真正帶 Alpha 透明通道的 PNG。
- 嚴守 R042 純文字署名 `by TaiOne`（不可點擊）與說明底部官方公開清單連結、MIT 授權與 GoatCounter 固定路徑 `/snap-polish/`。

## ⭐ 核心重點與現行決策
- 專案代號、資料夾、GitHub Repo 與 Pages 路徑一致：`snap-polish`。
- 現行採用 `v002 · Beta` 低調標記（`version.js` 嚴格保持 `v002`，UI 顯示 `v002 · Beta by TaiOne`）；18 語系 UI 已全數補齊，保留 `Beta` 待實體手機親測觸控手感、剪貼簿圖片寫入、Web Share API 與頂端安全區後轉正。
- 裝置定位：全裝置工具（桌機三區工作站＋鍵盤快速鍵 `1~6`/`Ctrl+Z`/`Ctrl+Y`/`Ctrl+Shift+Z`/`Ctrl+C`/`Ctrl+S`，手機上下分割＋單指拖曳打碼）。
- R053 分享策略：主頁分享鍵優先分享去敏 PNG（Web Share API Files），降級複製官方網址；「？」內提供分享連結鍵。
- 完整歷史堆疊（上限 60 步）：`undoStack`/`redoStack` 快照管理所有繪製與清空操作，支援 `Ctrl+Z` 復原、`Ctrl+Y` / `Ctrl+Shift+Z` 重做（包含救回剛清空的內容）。
- 偏好持久化：`localStorage` 僅保存背景、強度、留白、圓角、陰影、macOS 開關與視窗標題。

## 📥 近期討論收件區
- 2026-12-25（v002）：依使用者授權完成 `v002 · Beta` 微調優化——新增純黑實心色塊（`3`）、聚光箭頭標註（`5`）、完整 Undo/Redo 堆疊與按鈕（`Ctrl+Y`/`Ctrl+Shift+Z`），補齊全部 18 語系 UI（含 8 組背景名稱與 5 段加粗說明）。保留 `Beta` 待實體手機驗收後評估轉正升版 `v003`。
