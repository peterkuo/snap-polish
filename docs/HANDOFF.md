# 專案交接

## 目標與使用情境
- 零伺服器、3 秒上手的「截圖美化＋防還原打碼標註」獨立靜態 Web App（`snap-polish`）。
- 核心閉環：開箱預載虛構 SaaS 範例圖 → `Ctrl+V` / 拖曳 / 匯入本地截圖（Canvas 重繪自動剝離 EXIF/GPS）→ 像素級不可逆馬賽克／雙次降採樣模糊 → 紅框與自動遞增 ①②③ 步驟徽章 → 8 組漸層（含透明 Alpha）／留白／圓角／陰影／macOS 視窗標題列 → `Ctrl+C` 複製回剪貼簿、下載 PNG 或分享去敏 PNG。

## 使用者已確認的偏好、專案例外及原因
- 本次（2026-12-25）使用者明確全權授權一條龍完成實作、驗收、Git 本機提交、建立公開 Repo、GitHub Pages 部署、Local 與 `webApps` 公開清單同步，標記為 `v001 · Beta`。
- 移除原型專用的「← 總覽看板」連結，保留完整 `webapp-kit` 結構（`v001 · Beta by TaiOne`、「？」說明頁、離線單檔下載、歷史版本、MIT 授權、GoatCounter `/snap-polish/`）。
- 裝置優先順序：全裝置工具（桌機 1280×800 三區工作站與快捷鍵，手機 390×844 上下分割與單指拖曳）。
- R053 分享歸類：成果產出型，主頁提供分享去敏 PNG / 連結按鈕，「？」頂端另提供純連結分享鍵。
- Beta 語系例外：`en` / `zh-TW` 完整介面翻譯；18 語系說明／更新／下載欄位與 `tools/directory-names.json` 已齊備；其餘 16 語系 UI 暫回退英文，轉正前補齊。

## 檔案分工、資料保存、版本與快取機制
- `index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`sw.js`、`download.js`、`versions.js`、`version.js`、`manifest.webmanifest`、`icons/app-*.png`、`offline.html`、`history/index.json`。
- `version.js` 嚴格保持 `const RELEASE = 'v001';`；畫面顯示 `v001 · Beta by TaiOne`。
- `localStorage` 只保存語言（`snap-polish.language`）與外觀偏好（`snap-polish.prefs`），絕不保存圖片。
- `sw.js` 區隔 `browser`（含 `from=webApps` R037 自動查版）與 `manual`（獨立安裝版手動更新）快取。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 產生自包含 `offline.html`（內嵌 CSS/JS/LICENSE、無外部圖片/統計/SW，僅保留 R042 唯一目錄連結）。
- 全部程式、圖示與 SaaS 範例圖均為原創，詳見 `docs/RIGHTS.md` 與 `LICENSE`。

## 本次更新的通用偏好與範本同步狀態
- 2026-12-25 以最新版 `webapp-kit` 範本建立，`.webapp-kit` 與 `docs/WEBAPP-RULES.md` 已生成。
- 已對齊 R030（分模式更新＋離線下載）、R034（分段加粗說明）、R037（`from=webApps`）、R042（純文字署名＋說明底部連結）、R053（分享按鈕）、Beta 標記規範。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local 清單（`catalog.local` / `webApps.html`）**：已透過 `catalog.mjs --add snap-polish "截圖美化打碼"` 登記並 `--refresh` 刷新。
- **公開目錄 `webApps`**：已收錄為第 41 項（`app40` / `summary40`，分類 `writingTools`，標記 `data-version-file data-beta`，含 18 語系名稱與摘要、搜尋關鍵字與中英 SEO 介紹頁 `about/snap-polish/` & `about/zh-tw/snap-polish/`）；commit `9549f79`、`webApps` 發布版本 `v106`（`1d2d8292fc329151bdb8a7fe50bd71ab86857ffe`），36/36 測試 PASS。
- **待補**：`sitemap-sync` 與對 `https://peterkuo.github.io/snap-polish/` 的本機 HTTP GET 驗證因目前網路環境 DNS 將 `*.github.io` 解析到異常 IP（`202.39.62.156`）暫時逾時，列為 `pending`；GitHub Pages 後端部署狀態已確認為 `built` / `success`。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/snap-polish`（Public，分支 `main`，Pages 來源 `main` 根目錄，首發 commit `2f4f61ac76711eea04c1e6663aaa3b9b807d67e5`）
- 正式網址：`https://peterkuo.github.io/snap-polish/`（Pages deployment `8832954408`：`status: built`, `state: success`, `https_enforced: true`）

## 如何查核線上版本與本機待發布內容
- 正式站 `version.js` 應回傳 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta by TaiOne`。

## 統計、搜尋驗證及索引狀態
- GoatCounter：`https://taione.goatcounter.com/count?p=/snap-polish/&t=snap-polish`（僅正式站連線可見且非 iframe 觸發一次）。

## 已測項目與結果、實機待測項目
- 自動化單元與規範測試（`node --test tools/verify.mjs`）：**18 / 18 PASS**（無重複 id、18 語系說明與 `directory-names.json` 完整、離線單檔與唯一 R042 目錄連結、本地快取隔離、`from=webApps` R037、GoatCounter `/snap-polish/`、安全區 `--top-gap`、歷史封存檢驗、預覽伺服器白名單）。
- 無頭 Microsoft Edge 煙霧測試（桌面 `1280×800`、手機 `390×844`、獨立 `file://` `offline.html`）：**17 / 17 PASS**（0 `console.error` / `pageerror`、無水平溢位、頂列零重疊、`v001 · Beta by TaiOne` 純文字署名、主按鈕可見、真實馬賽克像素覆寫、模糊／紅框／步驟徽章、清空＋復原救回、PNG 匯出 `291KB` 驗證、繁中切換＋說明頁、阿拉伯文 RTL、`localStorage` 偏好重整還原、自訂圖片匯入、離線單檔啟動）。
- 實機待測：iPhone Safari / Android Chrome 的剪貼簿圖片寫入、Web Share API 檔案分享、頂端安全區清晰度與單指拖曳打碼手感。

## 已知限制與下一步
- 實機 iPhone Safari / Android Chrome 的剪貼簿寫入、Web Share API 檔案分享、頂端安全區與觸控拖曳手感待使用者實機檢視。
- 下一步微調建議：收集使用者回饋後評估是否加入 arrows/文字標籤、全 18 語系 UI 補齊、以及轉正移除 `Beta` 標記。
