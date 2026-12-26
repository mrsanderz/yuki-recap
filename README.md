# 滑雪年度回顧 / Yuki Recap

把 yukiyama（Ver.11.1 起）或其他滑雪 App 匯出的 GPX 變成 9 張年度回顧卡片。純靜態網站，沒有後端：把這個資料夾放到任何靜態空間（GitHub Pages、Cloudflare Pages、Netlify）就能用。

- `engine.js` GPX 解析、趟數／纜車判斷、年度統計、ZIP
- `cards.js` 1080×1920 卡片繪圖
- `app.js`、`index.html` 介面、匯入、匯出
- `resorts.js` 雪場名稱與範圍，© OpenStreetMap contributors（ODbL），經 Overture Maps

測試：`node test/engine.test.mjs`、`node test/ui.test.cjs`（需要 Playwright）
