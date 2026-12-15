# 交付檢查

每次 PR 和 main 更新皆依序執行 npm ci、npm run lint、npm run typecheck、npm test、npm run build、npm run test:e2e。任一步失敗即停止交付。

每個公式必須有 Vitest 對照值及邊界測試。Playwright 在 Chrome 桌面和手機模擬環境以正式產物驗證路由、倍率、錯誤、還原與保存。檢查 docs/screenshots 中的完整畫面。發布後另驗證線上首頁及直接開啟計算器。
