# hk-gov-rates 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes hk-gov-rates`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。
- 每次交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規範與地區豁免（HK / (A) 類硬地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`HK`**，公開清單 `webApps` 投遞標記為 `data-region="HK"`。
- **介面語系政策**：依規格，產品內文 UI 支援繁體中文（`zh-TW`，涵蓋 `zh-HK`/`zh-MO`/`zh-Hant`）與英文（`en`），其餘首選語系自動回退至 `en`；公開清單 `tools/directory-names.json` 維持完整 18 語系簡短名稱並附香港地區標示。待 Beta 轉正式版時依 `languages.md` 補齊全 18 語系 UI。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首顯示 `v001 · Beta by TaiOne`）。
- **雙導流位置**：作品主頁連結（`#moreApps`）固定只放「？」說明彈窗底部（`#feedback` 旁），不放主頁；分享按鈕（`#share`）依 R053 放「？」說明彈窗頂端。
- **免責底線**：主畫面結果區與「？」說明頁須清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 官方常數來源（香港差餉物業估價署累進差餉 5%/8%/12%、非住宅劃一 5%、第 515 章 3% 地租與季度差餉寬減上限）。
