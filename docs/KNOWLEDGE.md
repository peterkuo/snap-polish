# SnapPolish + Redact 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `snap-polish` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- 公開目錄 `webApps` 待總控統一同步至 `v005`（已於 `v004` 轉正移除 `Beta` 標記）。

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 零伺服器、打開 3 秒即上手的截圖美化與防還原打碼標註工具：本機貼上／拖曳截圖即可不可逆覆寫機密像素、加上聚光標註、套用漸層視窗外框並匯出已剝離 EXIF/GPS 的乾淨 PNG。

### 🏛️ 不可動憲法原則
- 100% 本機零伺服器影像處理：截圖與打碼永遠不上傳伺服器，也絕不寫入 `localStorage`。
- 防還原真像素覆寫：馬賽克（區塊均值覆寫）、模糊（雙次降採樣重繪）與純黑實心色塊（`#000000` 全不透明覆寫）禁止改用 CSS filter 或可還原圖層遮罩，亦不依賴跨瀏覽器不一致的 `ctx.filter`。
- 透明背景匯出必須跳過預覽棋盤格，輸出真正帶 Alpha 透明通道的 PNG。
- 嚴守 R042 純文字署名 `by TaiOne`（不可點擊）與說明底部唯一官方公開清單連結、MIT 授權與 GoatCounter 固定路徑 `/snap-polish/`。
- 專案代號、資料夾、GitHub Repo 與 Pages 路徑一致：`snap-polish`。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-25`：授權依專業判斷完成 micro-polish 微調（跳過需實體手機決定之項目）、全套驗證、發布與交接，保留 `Beta` 待實機親測。
- `2026-12-25`：全權委任執行 R2 規範升級（對齊 `webapp-kit` `d6540e5`）、UI 打磨、自動封存舊版、自動 `git commit` / `git push` 與交接收尾。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 專門用白話記錄「AI 知道、但真人未必清楚」的平台限制、隱藏假設、技術取捨代價與未來升級選項，供使用者隨時據以下決定。

- `2026-12-25`｜`history.mjs` 靜態掃描限制｜封存歷史版本時，`tools/history.mjs` 會自動改寫所有 `localStorage.(getItem|setItem|removeItem)(` 並拒絕 `localStorage.clear()` 或變數別名，且 `tools/verify.mjs` 禁止 `offline.html` 出現 `location.reload`、`fetch(`、`href=`/`src=`（僅放行 R042 單一目錄連結）｜日後新增逃生出口或偏好重置功能必須直接呼叫 `removeItem` 並避免使用 `location.reload` 字串。
- `2026-12-25`｜瀏覽器剪貼簿與檔案分享差異｜iPhone Safari / Android Chrome 對 `ClipboardItem` 寫入 PNG 與 `navigator.share({ files })` 的權限行為與桌機不同｜主流程保留下載降級與複製網址降級，並暫留 `Beta` 待實機驗收。
- `2026-12-25`｜模糊／馬賽克演算法取捨｜不使用 `ctx.filter`，改採雙次降採樣＋雙線性重繪與 `getImageData` 區塊均值覆寫｜換取 Safari/Chrome/Firefox 一致性與真正的不可逆像素破壞。
- `2026-12-25`｜滑桿只影響後續塗抹｜調整「馬賽克／模糊強度」滑桿只影響下一次拖曳建立的打碼區，不會即時回溯重算既有區塊｜避免誤操作削弱先前已確認的打碼保護。
- `2026-12-25`｜WCAG AA 對比度微調｜原主色 `#6366F1` 配白字僅約 4.46:1（略低於 AA 4.5:1），`v003` 微調 `--accent` 為 `#5548E6`（配白字 > 5.8:1）並將 `--text-muted` 提亮至 `#8A99B0`，維持視覺風格不變。
- `2026-12-25`｜GitHub Actions CI 與 Playwright｜新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`（CI 自動安裝 Playwright 執行桌面/手機/離線煙霧測試）；本機不裝 Playwright 亦可改以系統 Edge CDP 驗證，避免污染 repo 依賴。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜裝置定位｜全裝置工具（桌機三區工作站＋快速鍵 `1~6`/`?`/`Esc`/`Ctrl+Z`/`Ctrl+Y`/`Ctrl+Shift+Z`/`Ctrl+C`/`Ctrl+S`，手機上下分割＋單指拖曳）。
- `2026-12-25`｜R053 分享歸類｜成果產出型：主工具列提供「分享」鍵（優先分享去敏 PNG，否則複製官方網址），「？」說明頁頂端亦保留純連結分享鍵。
- `2026-12-25`｜完整歷史堆疊（上限 60 步）｜`undoStack`/`redoStack` 快照管理所有繪製與清空操作，包含一鍵救回剛清空的內容。
- `2026-12-25`｜偏好持久化與遷移｜`localStorage` 僅保存外觀與語言偏好（絕不存圖），`snap-polish.prefs` 自 `v003` 起附 `schemaVersion: 1`，損毀或非物件 JSON（如 `null`/`[]`）安全降級回預設值。
- `2026-12-25`｜Beta 標記策略｜`version.js` 嚴格保持 `const RELEASE = 'v003';`，頁首顯示 `v003 · Beta by TaiOne`；待實機手機驗收完成再轉正。

### 踩坑與解法（防重踩）
- `2026-12-25`｜`shareToolLink()` 取消分享誤報失敗｜使用者於系統分享面板按取消會拋出 `AbortError`，原程式未過濾導致誤跳失敗 Toast｜已於 `v003` 忽略 `AbortError` 並補上 `execCommand('copy')` 降級。
- `2026-12-25`｜`1280×800` 頂列 44px 按鈕擠壓｜全面拉高觸控目標至 `--tap-min: 44px` 後，將頂列換行斷點從 `1260px` 調為 `1380px`，實測全 18 語系於 `1280×800` 零溢位、零重疊。
- `2026-12-25`｜`JSON.parse("null")` 不拋錯但後續存取屬性報錯｜`loadPrefs()` 已補上物件型別檢查（`!parsed || typeof parsed !== 'object' || Array.isArray(parsed)`）。
- `2026-12-25`｜`.text-input:focus { outline: none; }` 移除鍵盤焦點提示｜改以 `:focus-visible` 明確顯示外框，兼顧滑鼠整潔與無障礙焦點。

## 📥 第四層：近期討論收件區（待壓縮）

- `2026-12-26`｜`v005` 依 `docs/REVIEW.md` 完成頂列極簡瘦身、畫布下方浮動工具膠囊（統一 SVG 圖示＋亮底克制選中態）、`workCanvas` 快取消除拖曳重算、`#rangeStrength` 依工具顯隱、`#btnShare` 能力偵測隱藏桌機無效分享、右欄改為「視窗美化／原圖純打碼」快捷版型，以及 R098 Top Layer Toast 與 Clear 一鍵 Undo。
