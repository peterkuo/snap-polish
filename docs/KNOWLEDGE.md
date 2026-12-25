# SnapPolish + Redact 專案知識庫

## 🏛️ 憲法原則（不可動底線）
- 100% 本機零伺服器影像處理：截圖與打碼永遠不上傳伺服器，也不寫入 `localStorage`。
- 防還原真像素覆寫：馬賽克（區塊均值覆寫）與模糊（雙次降採樣重繪）禁止改用 CSS filter 或可還原圖層遮罩，亦不依賴跨瀏覽器不一致的 `ctx.filter`。
- 透明背景匯出必須跳過預覽棋盤格，輸出真正帶 Alpha 透明通道的 PNG。
- 嚴守 R042 純文字署名 `by TaiOne`（不可點擊）與說明底部官方公開清單連結、MIT 授權與 GoatCounter 固定路徑 `/snap-polish/`。

## ⭐ 核心重點與現行決策
- 專案代號、資料夾、GitHub Repo 與 Pages 路徑一致：`snap-polish`。
- 首發採用 `v001 · Beta` 低調標記（`version.js` 嚴格保持 `v001`，UI 顯示 `v001 · Beta by TaiOne`）。
- Beta 階段介面完整支援 `en` + `zh-TW`，通用說明／更新欄位與 `tools/directory-names.json` 已完成全部 18 語系。
- 裝置定位：全裝置工具（桌機三區工作站＋鍵盤快速鍵 `1~4`/`Ctrl+Z`/`Ctrl+C`/`Ctrl+S`，手機上下分割＋單指拖曳打碼）。
- R053 分享策略：主頁分享鍵優先分享去敏 PNG（Web Share API Files），降級複製官方網址；「？」內提供分享連結鍵。
- 清空誤觸保護：清空操作後保留一份 `lastClearedOps`，按「復原」可立即救回。
- 偏好持久化：`localStorage` 僅保存背景、強度、留白、圓角、陰影、macOS 開關與視窗標題。

## 📥 近期討論收件區
- 2026-12-25：依使用者全權授權建立 `v001 · Beta` 首發版，待使用者數小時後檢視成品並提供微調回饋（如：是否新增箭頭/文字標註、打碼形狀切換、剩餘 16 語系 UI 補齊、轉正移除 Beta 標記）。
