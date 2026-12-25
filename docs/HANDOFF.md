# 專案交接

## 目標與使用情境
- 零伺服器、3 秒上手的「截圖美化＋防還原打碼標註」獨立靜態 Web App（`snap-polish`）。
- 核心閉環：開箱預載虛構 SaaS 範例圖 → `Ctrl+V` / 拖曳 / 匯入本地截圖（Canvas 重繪自動剝離 EXIF/GPS）→ 像素級不可逆馬賽克／雙次降採樣模糊／純黑實心色塊 → 紅框、聚光箭頭與自動遞增 ①②③ 步驟徽章（含完整 Undo/Redo 堆疊）→ 8 組漸層（含透明 Alpha）／留白／圓角／陰影／macOS 視窗標題列 → `Ctrl+C` 複製回剪貼簿、下載 PNG 或分享去敏 PNG。

## 使用者已確認的偏好、專案例外及原因
- 2026-12-25（`v002 · Beta`）：使用者明確授權依專業判斷落實微調建議（跳過需實體手機決定之項目）、驗證測試、本機提交、GitHub 推送與 Pages 發布、同步公開目錄與 Local 清單並更新交接收尾。
- **Beta 評估結論**：`v002` 已補齊全部 18 語系 UI（含 8 組背景名稱與 5 段加粗說明）、純黑實心色塊（`3`）、聚光箭頭（`5`）及完整 Undo/Redo 快照堆疊（`Ctrl+Y`/`Ctrl+Shift+Z`）；因實體手機（iPhone Safari / Android Chrome）之剪貼簿圖片寫入、Web Share API 檔案分享、頂端安全區與觸控拖曳手感尚待使用者親測，依專業判斷**保留 `v002 · Beta` 標記**，實機通過後即可於 `v003` 移除轉正。
- 移除原型專用的「← 總覽看板」連結，保留完整 `webapp-kit` 結構（`v002 · Beta by TaiOne`、「？」說明頁、離線單檔下載、歷史版本、MIT 授權、GoatCounter `/snap-polish/`）。
- 裝置優先順序：全裝置工具（桌機 1280×800 三區工作站與快捷鍵 `1~6`/`Ctrl+Z`/`Ctrl+Y`/`Ctrl+Shift+Z`/`Ctrl+C`/`Ctrl+S`，手機 390×844 上下分割與單指拖曳）。
- R053 分享歸類：成果產出型，主頁提供分享去敏 PNG / 連結按鈕，「？」頂端另提供純連結分享鍵。

## 檔案分工、資料保存、版本與快取機制
- `index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`sw.js`、`download.js`、`versions.js`、`version.js`、`manifest.webmanifest`、`icons/app-*.png`、`offline.html`、`history/index.json`、`history/v001.html`。
- `version.js` 嚴格保持 `const RELEASE = 'v002';`；畫面顯示 `v002 · Beta by TaiOne`。
- `localStorage` 只保存語言（`snap-polish.language`）與外觀偏好（`snap-polish.prefs`），絕不保存圖片。
- `sw.js` 區隔 `browser`（含 `from=webApps` R037 自動查版）與 `manual`（獨立安裝版手動更新）快取。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 產生自包含 `offline.html`（內嵌 CSS/JS/LICENSE、無外部圖片/統計/SW，僅保留 R042 唯一目錄連結）。
- 全部程式、圖示與 SaaS 範例圖均為原創，詳見 `docs/RIGHTS.md` 與 `LICENSE`。

## 本次更新的通用偏好與範本同步狀態
- 2026-12-25 以最新版 `webapp-kit` 範本建立，`.webapp-kit` 與 `docs/WEBAPP-RULES.md` 已生成。
- 已對齊 R030（分模式更新＋離線下載）、R034（分段加粗說明）、R037（`from=webApps`）、R042（純文字署名＋說明底部連結）、R053（分享按鈕）、Beta 標記規範。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local 清單（`catalog.local` / `webApps.html`）**：已於 `v002` 推送後執行 `node tools/catalog.mjs --refresh` 完成刷新。
- **公開目錄 `webApps`（待同步）**：首發 `v001` 已收錄為第 41 項（`app40` / `summary40`，分類 `writingTools`，標記 `data-version-file data-beta`，`webApps` `v106` / `1d2d829`）；本次 `v002` 同步因 `webApps` 公開目錄鎖排隊逾時（其他專案並行持有／等待中）且本機 DNS 將 `*.github.io` 解析到異常 IP（`202.39.62.156`）暫時標註**待同步**，待鎖空閒且 DNS 恢復後於 `webapp-kit` 執行 `node tools/publish-app.mjs snap-polish --sync` 補齊。
- **待補**：`sitemap-sync` 與對 `https://peterkuo.github.io/snap-polish/` 的本機 HTTP GET 驗證同樣受本機 DNS 解析異常（`202.39.62.156`）影響逾時，列為 `pending`；GitHub Pages 後端部署狀態已確認為 `built` / `success`。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/snap-polish`（Public，分支 `main`，Pages 來源 `main` 根目錄；`v001` 封存來源 `2e9f989c385aa30317dc8dd3e929d994382f5b34`；`v002` 交付 commit `a5ef1c3285fff98de437d43e52969e651aa36969`）
- 正式網址：`https://peterkuo.github.io/snap-polish/`（Pages build `1501891187`：`status: built`；deployment `8834161936`：`sha: a5ef1c3285fff98de437d43e52969e651aa36969`, `state: success`）

## 如何查核線上版本與本機待發布內容
- 正式站 `version.js` 應回傳 `const RELEASE = 'v002';`，頁首顯示 `v002 · Beta by TaiOne`。

## 統計、搜尋驗證及索引狀態
- GoatCounter：`https://taione.goatcounter.com/count?p=/snap-polish/&t=snap-polish`（僅正式站連線可見且非 iframe 觸發一次）。

## 已測項目與結果、實機待測項目
- 自動化單元與規範測試（`node --test tools/verify.mjs`）：**19 / 19 PASS**（含新增 18 語系 `uiMessages`、8 組 `gradNames`、5 段安全 `helpHtml` 完整性檢驗，以及 `history/v001.html` 隔離封存檢驗）。
- 無頭 Microsoft Edge 煙霧測試（桌面 `1280×800` 全 18 語系、手機 `390×844` 4 語系、獨立 `file://` `offline.html`）：**19 / 19 PASS**（0 `console.error` / `pageerror` / 失敗請求、全 18 語系桌面零水平溢位與頂列零重疊、`v002 · Beta by TaiOne` 純文字署名、純黑實心色塊精確覆寫 `[0,0,0,255]`、馬賽克／模糊／紅框／箭頭／步驟統計正確、完整 Undo/Redo/Clear snapshot 堆疊驗證、`Ctrl+Z`/`Ctrl+Y`/`Ctrl+Shift+Z`、阿拉伯文 RTL、`localStorage` 偏好重整還原不存操作、離線單檔啟動）。
- 實機待測：iPhone Safari / Android Chrome 的剪貼簿圖片寫入、Web Share API 檔案分享、頂端安全區清晰度與單指拖曳打碼手感。

## 已知限制與下一步
- 實機 iPhone Safari / Android Chrome 的剪貼簿寫入、Web Share API 檔案分享、頂端安全區與觸控拖曳手感待使用者實機檢視。
- 待實體手機驗收通過後，下一輪即可移除 `Beta` 標記轉正升版為 `v003`。
