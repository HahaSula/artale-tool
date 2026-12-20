# Artale Toolbox

繁體中文練等工具。比較五種組隊任務和野外打怪的 EXP/min，設定只保留在目前瀏覽器。

[工具箱首頁](https://hahasula.github.io/artale-tool/) · [練等路線規劃器](https://hahasula.github.io/artale-tool/route.html)

規劃器支援分段設定與經驗比對。執行 node scripts/preview-route.mjs 可產生離線版，再用 node scripts/check-route.mjs 測試。更新 main 後會先驗證，再部署 dist。

## 本機開發

使用 Node.js 24、npm 和 Chrome。在專案根目錄執行 npm ci，再執行 npm run dev，開啟終端顯示的 /artale-tool/ 網址。

依序執行 npm run lint、npm run typecheck、npm test、npm run build、npm run test:e2e。最後一項會自動預覽 dist 並擷取桌面和手機模擬畫面。

## 維護

- 新工具放在 src/tools/ 下，於 src/main.tsx 加入首頁連結與 hash 路由，補上單元與瀏覽器測試。
- 更新 src/data/ 下的 JSON 時，核對 [規格](docs/SPEC.md) 第 6 節，保留原始紀錄，在 [資料來源](docs/data-sources.md) 註明理由與證據等級。同步驗證時間、倍率和對照結果。
- 參閱 [架構](docs/architecture.md) 與 [測試政策](docs/testing-policy.md)。

本工具為非官方 Artale 玩家工具，結果依據玩家實測及倍率模型推算。
