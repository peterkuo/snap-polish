# 專案交接

## 目標與使用情境
- 零伺服器、3 秒上手的「截圖美化＋防還原打碼標註」獨立靜態 Web App（`snap-polish`）。
- 核心閉環：開箱預載虛構 SaaS 範例圖 → `Ctrl+V` / 拖曳 / 匯入本地截圖（Canvas 重繪自動剝離 EXIF/GPS）→ 像素級不可逆馬賽克／雙次降採樣模糊／純黑實心色塊 → 紅框、聚光箭頭與自動遞增 ①②③ 步驟徽章（含完整 Undo/Redo 堆疊）→ 8 組漸層（含透明 Alpha）／留白／圓角／陰影／macOS 視窗標題列 → `Ctrl+C` 複製回剪貼簿、下載 PNG 或分享去敏 PNG。

## 使用者已確認的偏好、專案例外及原因
- 2026-12-25（`v003 · Beta`）：使用者明確授權依專業判斷全面升級最新 `webapp-kit` 規範（`d6540e5`）、打磨 UI/互動、自動封存舊版 `v002`、執行驗證、本機 `git commit` 並 `git push origin main` 發布 GitHub Pages，留下完整交接與四層知識庫並收尾（不修改 `webApps` 公開清單，由協調者批次同步）。
- **Beta 評估結論**：維持 `v003 · Beta` 低調標記，待實體手機（iPhone Safari / Android Chrome）完成剪貼簿圖片寫入、Web Share API 檔案分享、頂端安全區與觸控拖曳手感驗收後再轉正。
- 裝置優先順序：全裝置工具（桌機 1280×800 工作站與快捷鍵 `1~6`/`?`/`Esc`/`Ctrl+Z`/`Ctrl+Y`/`Ctrl+Shift+Z`/`Ctrl+C`/`Ctrl+S`，手機 390×844 上下分割與單指拖曳）。
- R053 分享歸類：成果產出型，主頁工具列提供分享去敏 PNG / 連結按鈕（`#btnShare`），「？」說明頁頂端亦提供純連結分享鍵（`#btnShareLink`）。

## 檔案分工、資料保存、版本與快取機制
- 核心檔案：`index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`sw.js`、`download.js`、`versions.js`、`version.js`、`manifest.webmanifest`、`icons/app-*.png`、`offline.html`、`history/index.json`、`history/v001.html`、`history/v002.html`。
- CI 與測試：`tools/verify.mjs`、`tools/smoke.mjs`、`.github/workflows/verify.yml`。
- `version.js` 嚴格保持 `const RELEASE = 'v003';`；畫面顯示 `v003 · Beta by TaiOne`。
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
- 正式站 `version.js` 應回傳 `const RELEASE = 'v003';`，頁首顯示 `v003 · Beta by TaiOne`。

## 統計、搜尋驗證及索引狀態
- GoatCounter：`https://taione.goatcounter.com/count?p=/snap-polish/&t=snap-polish`（僅正式站連線可見且非 iframe 觸發一次）。

## 已測項目與結果、實機待測項目
- 自動化單元與規範測試（`node --test tools/verify.mjs`）：**20 / 20 PASS**（含新增 R2 靜態規範檢驗與 `history/v002.html` 隔離封存檢驗）。
- JS 語法檢查（`node --check`）：`app.js`、`site.js`、`download.js`、`versions.js`、`sw.js`、`locales.js`、`tools/smoke.mjs`、`tools/verify.mjs` 全數通過。
- 無頭 Microsoft Edge CDP 煙霧測試（暫存腳本已刪除）：**全數 PASS**——涵蓋桌面 `1280×800` 全 18 語系零水平溢位與頂列零重疊、手機 `390×844` 4 語系（含阿拉伯文 RTL）零溢位、全部主要互動元素 ≥ 44×44px、`?` 開說明 / `Esc` 關彈窗與取消拖曳、純黑實心色塊 `[0,0,0,255]`、箭頭／步驟／Undo／Redo／Clear 復原、R053 分享 `AbortError` 不誤報＋1.8s Toast 不擠動版面、`schemaVersion: 1` 重整還原＋損毀/`null` JSON 降級、全域錯誤逃生出口、`file://` `offline.html` 啟動與唯一 R042 連結、0 `console.error` / `pageerror` / HTTP≥400。
- 實機待測：iPhone Safari / Android Chrome 的剪貼簿圖片寫入、Web Share API 檔案分享、頂端安全區清晰度與觸控拖曳打碼手感。

## 已知限制與下一步
- 本機無安裝 Playwright（`tools/smoke.mjs` 由 GitHub Actions CI 自動安裝 Playwright 執行）。
- 待協調者批次同步 `webApps` 公開清單至 `v003`，並待實體手機驗收通過後於下一輪評估移除 `Beta` 轉正。
