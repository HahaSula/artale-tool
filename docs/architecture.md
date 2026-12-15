# 系統架構

Vite 以 /artale-tool/ 為基底建置靜態網站。src/main.tsx 處理首頁與工具切換。CalculatorPage 讀取 JSON，將設定交給純函式 calculator.ts，顯示時才四捨五入。表格比值以野外效率除以任務效率。

settings.ts 從 artale.exp.v1 還原設定。版本變更時更換鍵名。資料損壞時回復預設，禁止儲存時仍可在當頁操作。為防止換算溢位，標準值上限為 Number.MAX_VALUE / 1000。
