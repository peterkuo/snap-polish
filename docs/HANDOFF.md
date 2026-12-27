# 專案交接

## 目標與使用情境
- 零伺服器、3 秒上手的「截圖美化＋防還原打碼標註」獨立靜態 Web App（`snap-polish`）。
- 核心閉環：開箱預載虛構 SaaS 範例圖 → `Ctrl+V` / 拖曳 / 匯入本地截圖（Canvas 重繪自動剝離 EXIF/GPS）→ 像素級不可逆馬賽克／雙次降採樣模糊／純黑實心色塊 → 紅框、聚光箭頭與自動遞增 ①②③ 步驟徽章（含完整 Undo/Redo 堆疊）→ 8 組漸層（含透明 Alpha）／留白／圓角／陰影／macOS 視窗標題列 → `Ctrl+C` 複製回剪貼簿、下載 PNG 或分享去敏 PNG。

## 使用者已確認的偏好、專案例外及原因
- 2026-12-26（`v005`）：依 `docs/REVIEW.md`（原評分 78）完成全量自動化修繕 Top 3 與關鍵 Bug：
  1. **頂列瘦身＋畫布下方浮動工具膠囊**：移除頂列 `#exifBadge` 與 `.brand-tag`、將 `#language` 移入「？」彈窗、把 `.toolbar-capsule` 移至畫布下方並將工具符號升級為統一線寬 SVG（`#btnClearOps` 改垃圾桶圖示＋Toast 附帶一鍵 Undo）、`.tool-btn.active` 改為克制高對比亮底，全頁僅保留 `#btnDownload` 為唯一紫藍主強調鈕，救回 1280×800 筆電單排頂列與手機 `56dvh+` 畫布高度。
  2. **修復 `#btnShare` 預期落差**：啟動時偵測 `navigator.canShare({ files })`，僅在支援原生檔案分享時顯示主頁 `#btnShare`（不支援的桌機環境隱藏，不再靜默改複製網址）；工具網址分享專留於「？」彈窗 `#btnShareLink`。
  3. **快取 `workCanvas`＋條件顯示 `#rangeStrength`**：將馬賽克／雙次模糊／純黑覆寫抽為 `rebuildRedactedLayer()` 與 `redactedDirty` 旗標，拖曳預覽與外框滑桿不再重算像素層；`#rangeStrength` 僅在 `mosaic`/`blur` 時顯示並標註「套用於新塗抹」。
  4. **右欄 80/20 減法＋一鍵快捷版型**：移除重複 `.security-card` 與計數標籤，改提供「視窗美化 / 原圖純打碼」一鍵切換與底部單行靜態本機隱私小字；觸控裝置自動隱藏桌機鍵盤提示；Toast 升級 `popover="manual"` Top Layer（R098）並修復 `tools/smoke.mjs` 過時 `Beta` 檢查，同步補齊 18 語系 `locales.js` 與重建 `offline.html`。
- 裝置優先順序：全裝置工具（桌機 1280×800 工作站與快捷鍵 `1~6`/`?`/`Esc`/`Ctrl+Z`/`Ctrl+Y`/`Ctrl+Shift+Z`/`Ctrl+C`/`Ctrl+S`，手機 390×844 單排頂列＋`56dvh+` 畫布＋拇指熱區浮動工具列）。
- R053 分享歸類：成果產出型，主頁 `#btnShare` 依 `navigator.canShare({ files })` 支援度動態顯隱，「？」說明頁頂端提供純連結分享鍵（`#btnShareLink`）。

## 檔案分工、資料保存、版本與快取機制
- 核心檔案：`index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`sw.js`、`download.js`、`versions.js`、`version.js`、`manifest.webmanifest`、`icons/app-*.png`、`offline.html`、`history/index.json`、`history/v001.html`、`history/v002.html`。
- CI 與測試：`tools/verify.mjs`、`tools/smoke.mjs`、`.github/workflows/verify.yml`。
- `version.js` 嚴格保持 `const RELEASE = 'v005';`；畫面顯示 `v005 by TaiOne`（`v004` 已轉正移除 Beta）。
- `localStorage` 只保存語言（`snap-polish.language`）與帶 `schemaVersion: 1` 的外觀偏好（`snap-polish.prefs`），所有讀寫皆包 `try/catch` 且讀到損毀／非物件 JSON 安全降級，絕不保存圖片。
- `sw.js` 區隔 `browser`（含 `from=webApps` R037 自動查版）與 `manual`（獨立安裝版手動更新）快取。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 產生自包含 `offline.html`（內嵌 CSS/JS/LICENSE、無外部圖片/統計/SW，僅保留 R042 唯一目錄連結）。
- `history/v001.html`（`2e9f989`）與 `history/v002.html`（`33cf698`）皆已封存至 `history/` 並通過 CSP 與儲存隔離檢驗。
- 全部程式、圖示與 SaaS 範例圖均為原創，詳見 `docs/RIGHTS.md` 與 `LICENSE`。

## 本次更新的通用偏好與範本同步狀態（`v003 · Beta`）
- 2026-12-25 對齊 `webapp-kit` `d6540e5`：
  - 四層 `docs/KNOWLEDGE.md`（願景／憲法／真人原話 → 技術真相與決策依據 → 核心決策與踩坑 → 近期收件區，精簡 ≤ 150 行）。
  - 防禦性前端：`snap-polish.prefs` 加上 `schemaVersion: 1` 與損毀/非物件 JSON 防護；新增全域 `window.onerror` / `unhandledrejection` 逃生出口（含「重設設定／重新載入」，遵守 `offline.html` 禁 `location.reload`）；`site.js` `report()` 補語言字典 fallback。
  - 系列一致性與 UI 打磨：補齊共用 CSS Design Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min: 44px`）、主按鍵與工具鍵 ≥ 44×44px（頂列斷點調整為 `1380px` 維持 1280×800 全 18 語系零重疊）、`--accent` 微調為 `#5548E6`（白字對比 > 5.8:1 達 WCAG AA）、`--text-muted` 提亮至 `#8A99B0`、`:focus-visible` 涵蓋 `.text-input`、滑桿擴大觸控熱區至 `28px`、補上 `:active` 按壓回饋與 `@media (prefers-reduced-motion: reduce)`。
  - 微互動契約：Toast 改為 `1800ms` 自動淡出且清除舊計時器；補上 `?` 鍵開說明與 `Esc` 取消拖曳框選；`shareToolLink()` 修復取消分享（`AbortError`）誤報失敗 Toast 並補上 `execCommand('copy')` 降級；補齊 `og:image` / `og:image:alt`。
  - GitHub Actions CI：新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`；`tools/verify.mjs` 增補 R2 靜態規範測試。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- 本輪未修改 `webApps` 公開清單（依指示由協調者統一批次同步）；`webApps` 尚待同步 `v003`（原收錄於第 41 項 `app40`、`data-version-file data-beta`）。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/smoke.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/snap-polish`（Public，分支 `main`，Pages 來源 `main` 根目錄；`v001` 封存 `2e9f989`、`v002` 封存 `33cf698`）
- 正式網址：`https://peterkuo.github.io/snap-polish/`

## 如何查核線上版本與本機待發布內容
- 正式站 `version.js` 應回傳 `const RELEASE = 'v005';`，頁首顯示 `v005 by TaiOne`。

## 統計、搜尋驗證及索引狀態
- GoatCounter：`https://taione.goatcounter.com/count?p=/snap-polish/&t=snap-polish`（僅正式站連線可見且非 iframe 觸發一次）。

## 已測項目與結果、實機待測項目
- 自動化單元與規範測試（`node --test tools/verify.mjs`）：**20 / 20 PASS**（含 18 語系新增鍵值完整度、`offline.html` 離線單檔與 R2 規範檢驗）。
- 靜態穩定性檢查（`stability-lint.mjs snap-polish`）：**PASS（0 error, 0 warn）**。
- 無頭瀏覽器煙霧測試（`stability-smoke.mjs snap-polish`）：**PASS（5 / 5 gates）**。
- 實機待測：iPhone Safari / Android Chrome 的剪貼簿圖片寫入、Web Share API 檔案分享與實體觸控拖曳打碼手感。

## 已知限制與下一步
- 本機無安裝 Playwright（`tools/smoke.mjs` 由 GitHub Actions CI 自動安裝 Playwright 執行；已修復其中過時的 `Beta` 字串斷言）。
- 已透過 `directory-queue.mjs` 排入公開目錄同步佇列，留待總控統一同步 `webApps` 至 `v005`。

- 2026-12-27 (v006): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
