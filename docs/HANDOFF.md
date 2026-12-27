# hk-gov-rates 接手紀錄

## 專案定位與地區標記
- **產品名稱**：HK Rates & Gov Rent Calc（香港差餉與地租試算）
- **Slug / Repo**：`hk-gov-rates` / `peterkuo/hk-gov-rates`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`HK`**（公開清單 `webApps` 標記 `data-region="HK"`）。
- **語系政策**：介面 UI 支援 `zh-TW`（對映 `zh-HK`/`zh-MO`/`zh-Hant`）+ `en`（其餘首選語系回退至 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明適用香港（HK）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留精確白名單之 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）連結，並含完整 MIT License。

## 本機預覽、測試與驗收指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs hk-gov-rates --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs hk-gov-rates
```

## GitHub 發布解耦狀態
- **目前狀態**：已完成功能實作、全套驗收與乾淨本機 `git commit`（分支 `main`），**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 GH 單線發布解耦規範，本開發對話未執行 `gh repo create` 或 `git push`）。
- **預期公開網址**：`https://peterkuo.github.io/hk-gov-rates/`
- **Local 測試清單**：已透過 `catalog.mjs --add hk-gov-rates "HK Rates & Gov Rent Calc"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 5%/8%/12% 累進階梯與 3% 地租與季度寬減邊界測試、`(A)` 類 `zh-TW`/`en` 語系與回退測試、18 語系 `directory-names.json`、雙導流白名單、離線單檔與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs hk-gov-rates --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs hk-gov-rates`（於 `concurrency-gate.mjs` 保護下）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`en`/`zh-TW`、`file://offline.html`、`$180k`/`$960k`/自訂寬減/Reset+Undo/`?` 彈窗 `#share` 與 `#moreApps`）：PASS（0 錯誤、0 溢位、0 遮擋、手機按鈕最小 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據（2025–2026）：香港差餉物業估價署（RVD）2025 年 1 月起實施之住宅累進差餉（首 HK$550,000 @ 5%、次 HK$250,000 @ 8%、餘額 >HK$800,000 @ 12%）、非住宅劃一 5%、第 515 章 3% 地租（不適用差餉寬減）、2025–2026 預算案首季 HK$500 寬減上限與 2026–2027 首兩季每季 HK$500 寬減上限。

## 已知限制與下一步
- 轉正式版（移除 `Beta` 標記）前需補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。
- 由「GH 發布員」接手完成 GitHub 建倉、推送、`main` 根目錄 Pages 啟用、線上驗收與投遞 `directory-queue`（標註 `data-region="HK"` 與 `Beta`）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T20:22:36.319Z
- **GitHub 儲存庫**：https://github.com/peterkuo/hk-gov-rates（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/hk-gov-rates/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs hk-gov-rates --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
