# snap-polish 專案規則

此為獨立的 GitHub Pages Web App（`https://peterkuo.github.io/snap-polish/`）。先讀工作區規範與相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新、本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 與 Git 工作區。
- 只有本產品負責窗口可依授權修改本產品；寫入前取得 `snap-polish` 鎖，發布同步公開清單時一次取得 `snap-polish,webApps` 鎖。
- 交付內容修改後先跑 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs` 與無頭瀏覽器煙霧測試。
- 發布採乾淨 `main` 執行 `node tools/publish.mjs`（或從共用庫走 `publish-app.mjs` 並搭配 `webApps` 同步）。

## 本專案特有需求與例外

- **Beta 試作標記**：`version.js` 維持嚴格格式 `const RELEASE = 'v001';`；畫面頁首版號旁顯示低調純文字 `v001 · Beta by TaiOne`（符合 R042 與 `publishing.md` Beta 規範）。
- **Beta 語系例外**：目前介面文案優先完整支援 `en` 與 `zh-TW`（18 語系通用說明／更新欄位與 `tools/directory-names.json` 18 語系名稱已全填妥），其餘 16 語系 UI 暫時回退英文，轉正前補齊。
- **R042 離線單檔連結**：`offline.html` 與 `history/` 封存檔保留唯一的官方公開目錄連結 `https://peterkuo.github.io/webApps/`（點擊另開分頁、不預載、零其他外部 `href`/`src`）；`tools/verify.mjs` 與 `tools/history.mjs` 皆採精準放行此單一連結。
- **R053 分享按鈕歸類**：本工具為成果產出型（美化去敏截圖），主工具列提供「分享」鍵（優先用 Web Share API 分享去敏 PNG，否則分享官方網址或複製連結），「？」說明頁頂端亦提供純連結分享鍵。
- **防還原真像素保護**：馬賽克以 `getImageData`/`putImageData` 區塊均值覆寫；模糊採雙次降採樣＋雙線性重繪（禁用 `ctx.filter` 與假遮罩層），調整排版不偏移。
- **文字選取例外**：僅在 `<canvas>` 元件停用文字選取與設定 `touch-action: none`，避免拖曳打碼時誤選頁面文字；頁首版號署名與其他文字皆保留自由選取。
