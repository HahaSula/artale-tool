# Artale Toolbox — Project Specification

## 1. Project Overview

### 1.1 Project Name

Artale Toolbox

Suggested repository name: `artale-toolbox`

### 1.2 Objective

建立一個以 GitHub 為主體、透過 GitHub Pages 提供服務的 Artale 遊戲工具網站。

第一階段僅提供經驗效率計算器（EXP Efficiency Calculator），但整體架構必須允許未來新增其他獨立工具。

### 1.3 Design Principles

- GitHub as Source of Truth。
- Static-first architecture。
- Client-side computation。
- Configuration-driven data。
- Modular tool architecture。
- Mobile and desktop friendly。
- Documentation as Code。
- 所有計算邏輯必須具備可重複執行的 automated tests。
- 實測資料、推算資料及未驗證資料必須明確區分。
- 不應為尚未存在的功能進行過度設計。

## 2. Scope

### 2.1 MVP

- Toolbox 首頁。
- 經驗效率計算器。
- 組隊任務經驗效率比較。
- 野外打怪經驗效率估算。
- 刺客、暗殺者與烈焰實測效率 Preset。
- 自訂野外效率。
- 互動式比較圖表。
- 使用者設定保存。
- GitHub Actions CI/CD。
- GitHub Pages deployment。

### 2.2 Out of Scope

- 使用者帳號與登入。
- Backend API。
- Database。
- 遊戲資料自動爬取。
- 即時遊戲資料串接。
- 遊戲自動化操作。
- 裝備及傷害計算器。
- 線上等級經驗資料庫與自動更新。
- 跨裝置同步設定。

## 3. Technical Architecture

### 3.1 Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Language | TypeScript |
| Build Tool | Vite |
| Styling | CSS / Tailwind CSS |
| Unit Testing | Vitest |
| E2E Testing | Playwright |
| Hosting | GitHub Pages |
| CI/CD | GitHub Actions |
| Local Persistence | LocalStorage |
| Package Manager | npm |

除非有明確需求，否則不得引入 Backend 或需要付費的外部服務。

### 3.2 Architecture

```mermaid
flowchart TD
    User[User Browser]
    Pages[GitHub Pages]
    UI[Toolbox UI]
    Tool[EXP Calculator]
    Engine[Calculation Engine]
    Data[Game Data and Presets]
    Storage[LocalStorage]
    Repo[GitHub Repository]
    CI[GitHub Actions]

    Repo --> CI
    CI --> Pages
    Pages --> User
    User --> UI
    UI --> Tool
    Tool --> Engine
    Data --> Engine
    Tool <--> Storage
```

所有計算皆在使用者瀏覽器內完成。

### 3.3 Repository Structure

```text
artale-toolbox/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── docs/
│   ├── SPEC.md
│   ├── architecture.md
│   ├── data-sources.md
│   ├── testing-policy.md
│   └── adr/
├── src/
│   ├── app/
│   ├── components/
│   ├── tools/
│   │   └── exp-calculator/
│   │       ├── components/
│   │       ├── calculator.ts
│   │       ├── calculator.test.ts
│   │       ├── types.ts
│   │       └── index.ts
│   ├── data/
│   │   ├── party-quests.json
│   │   └── grinding-presets.json
│   ├── hooks/
│   └── styles/
├── tests/
│   └── e2e/
├── public/
├── AGENTS.md
├── README.md
├── package.json
└── vite.config.ts
```

此結構為建議架構，可依實際實作調整，但必須維持 UI、計算邏輯及遊戲資料的分離。

## 4. Functional Requirements

### FR-001 — Toolbox Homepage

提供工具入口首頁。

每個工具應包含：

- Tool name。
- Description。
- Tool link。

MVP 僅有：

- 經驗效率計算器。

新增其他工具時，不應需要修改既有計算器的核心邏輯。

### FR-002 — Party Quest EXP Multiplier

使用者可以選擇組隊任務活動倍率：

- 1x
- 1.5x
- 2x
- 3x
- 4x

組隊任務經驗倍率與野外打怪經驗倍率必須獨立。

### FR-003 — Party Quest Dataset

初始資料如下：

| Quest | Level Range | Base EXP/Run | Duration (min) | Status |
|---|---|---:|---:|---|
| 101 泥人 | 35–51 | 27500 | 6 | Derived |
| 女神 | 51–55 | 24700 | 2.5 | Derived |
| 金勾（一般） | 55–71 | 50000 | 5 | Derived |
| 金勾（掉寶） | 55–71 | 50000 | 3.7 | Derived |
| 羅茱 | 71–77 | 210000 | 12 | Estimated |

Level Range 為本次練等路線的參考區間，不代表遊戲官方入場限制。

金勾一般與掉寶團使用相同單場經驗，但完成時間不同。

明細顯示每場估算分鐘數。勾選「自訂時間」後，以資料表時間為初值，允許逐項修改正數分鐘（含小數），保存設定並即時更新效率。取消勾選或重設時恢復原始時間。

羅茱資料尚未實測，UI 必須顯示估算標記。

組隊任務資料不得 Hardcode 在 UI Component 中。

### FR-004 — Grinding Efficiency Presets

野外打怪標準效率定義：

> 無活動加倍、無經驗券、僅包含祈禱 +25% 時，每分鐘取得的經驗值。

初始 Preset：

| ID | Class | Stage | Map | Standard EXP/min |
|---|---|---|---|---:|
| thief-pre-third | 刺客 | 三轉前 Lv.64–66 | CD | 25805 |
| thief-post-third | 暗殺者 | 三轉後 Lv.70 | CD | 30900 |
| flame-canyon2-assisted | 烈焰 | Lv.78 | 深海峽谷2（有人幫拆魚屋） | 約 91664 |
| flame-blue-wyvern-82 | 烈焰 | Lv.82 | 藍翼龍巢穴 | 約 102501（實測反推） |

以上為實測資料反推後採用的標準值，並非僅祈禱環境下直接實測。

使用者可以：

- 選擇 Preset。
- 修改標準 EXP/min。
- 直接輸入標準效率，或用實測總經驗、分鐘數與當時活動、券、祈禱反推標準值。自訂不需職業或地圖。實測速度為 100%，實測加成與模擬設定獨立，套用後僅保存標準值。

修改 Preset 的標準效率時，應切換至 Custom 狀態，不得修改原始 Preset。

### FR-005 — Grinding Event Multiplier

野外活動經驗倍率（依玩家提供的活動條件新增 Lv.71 以上 1.3 倍，手動選用，組隊倍率不變）：

- 1x
- 1.3x
- 1.5x
- 2x
- 3x
- 4x

### FR-006 — EXP Coupon

野外經驗券：

- 不使用。
- 2倍券。
- 3倍券。

經驗券與野外活動使用共同加算乘區，不可直接相乘。

### FR-007 — Holy Symbol

提供祈禱開關：

- Enabled: +25%。
- Disabled: +0%。

預設 Enabled。

即使關閉祈禱，標準效率輸入欄位的定義仍然是「僅含祈禱的 EXP/min」，計算引擎必須正確還原基礎效率。

### FR-008 — Relative Grinding Speed

允許使用者調整相對擊殺效率。

- Minimum: 50%。
- Maximum: 200%。
- Step: 5%。
- Default: 100%。

此參數用於模擬：

- 裝備提升。
- 技能提升。
- 地圖效率差異。
- 職業效率差異。
- 擊殺速度變化。

擊殺效率屬於獨立乘區，不得與經驗加成直接相加。

### FR-009 — Calculation Results

顯示以下結果：

- 野外總經驗倍率。
- 相對僅祈禱的經驗倍率。
- 野外 EXP/min。
- 野外 EXP/30min。
- 野外 EXP/hour。
- 各組隊任務 EXP/min。
- 各組隊任務 EXP/hour。
- 野外相對各組隊任務效率百分比。

所有結果必須隨輸入即時更新。

### FR-010 — Comparison Chart

提供水平長條圖，比較：

- 101 泥人。
- 女神。
- 金勾（一般）。
- 金勾（掉寶）。
- 羅茱。
- 野外打怪。

以 EXP/min 作為統一比較單位。

野外打怪與組隊任務應具有可辨識的視覺差異。

圖表必須搭配數值表格，不可只透過顏色傳遞資訊。

### FR-011 — Persistence

透過 LocalStorage 保存：

- 組隊任務倍率。
- 野外活動倍率。
- 經驗券選擇。
- 祈禱開關。
- 選擇的 Preset。
- 自訂標準效率。
- 相對擊殺效率。

重新整理頁面後，應恢復上次設定。

若 LocalStorage 資料損壞或版本不相容，應安全地恢復預設值。

### FR-012 — Reset

提供兩種設定還原方式。

Default：

- 組隊任務：1x。
- 野外活動：1x。
- 經驗券：不使用。
- 祈禱：Enabled。
- Preset：三轉前刺客。
- 擊殺效率：100%。

Historical Event Preset：

- 組隊任務：3x。
- 野外活動：2x。
- 經驗券：不使用。
- 祈禱：Enabled。
- Preset：三轉前刺客。
- 擊殺效率：100%。

## 5. Calculation Specification

### 5.1 Party Quest EXP

Variables:

- P: Party Quest event multiplier。
- E: Base EXP per run。
- T: Duration per run in minutes。

Formula:

```text
PQ_EXP_PER_RUN = E × P

PQ_EXP_PER_MIN = E × P / T

PQ_EXP_PER_HOUR = PQ_EXP_PER_MIN × 60
```

組隊任務不套用野外活動、祈禱、經驗券及擊殺效率設定。

### 5.2 Grinding EXP

Variables:

- B: Standard EXP/min, including Holy Symbol。
- W: Wild event multiplier。
- C: Coupon multiplier。
- H: Holy Symbol bonus, either 0.25 or 0。
- S: Relative grinding speed percentage。

Formula:

```text
RAW_EXP_PER_MIN = B / 1.25

TOTAL_EXP_MULTIPLIER = 1 + (W - 1) + (C - 1) + H

RELATIVE_EXP_MULTIPLIER = TOTAL_EXP_MULTIPLIER / 1.25

GRINDING_EXP_PER_MIN =
    RAW_EXP_PER_MIN
    × TOTAL_EXP_MULTIPLIER
    × (S / 100)

GRINDING_EXP_PER_30MIN =
    GRINDING_EXP_PER_MIN × 30

GRINDING_EXP_PER_HOUR =
    GRINDING_EXP_PER_MIN × 60
```

### 5.3 Comparison Ratio

```text
RELATIVE_EFFICIENCY_PERCENT =
    GRINDING_EXP_PER_MIN
    / PQ_EXP_PER_MIN
    × 100
```

Interpretation:

- 100%: 效率相同。
- 150%: 野外效率高出50%。
- 80%: 野外效率低20%。

### 5.4 Precision

- 所有中間計算保留原始浮點精度。
- EXP/min 顯示至整數。
- EXP/hour 可使用萬為單位，保留小數點後兩位。
- 比較百分比保留小數點後一位。
- 不得使用已四捨五入的顯示值進行後續計算。

## 6. Data Specification

### 6.1 Party Quest Schema

```typescript
interface PartyQuest {
  id: string;
  name: string;
  recommendedLevelRange: {
    min: number;
    max: number;
  };
  baseExpPerRun: number;
  durationMinutes: number;
  evidenceStatus:
    | "measured"
    | "derived"
    | "estimated";
  evidenceIds?: string[];
  notes?: string;
}
```

### 6.2 Grinding Preset Schema

```typescript
interface GrindingPreset {
  id: string;
  name: string;
  className: string;
  mapName: string;
  levelRange: {
    min: number;
    max: number;
  };
  standardExpPerMinute: number;
  baselineHolySymbolBonus: 0.25;
  evidenceStatus:
    | "measured"
    | "derived"
    | "estimated";
  evidenceIds?: string[];
  notes?: string;
}
```

### 6.3 Evidence Records

保留原始測試紀錄，避免未來只有推算結果而無法追溯來源。

| Level | Stage | Duration (sec) | EXP | Event | Coupon | Holy Symbol |
|---|---|---:|---:|---:|---:|---:|
| 64–66 | Pre-third | 1116 | 1167540 | 2 | 2 | 0.25 |
| 64–66 | Pre-third | 442 | 651880 | 2 | 3 | 0.25 |
| 66 | Pre-third | 598 | 868890 | 2 | 3 | 0.25 |
| 70 | Post-third | 1750 | 3064180 | 2 | 3 | 0.25 |

另外保留組隊任務觀測紀錄：

| Quest | Observed EXP/Run | Duration (min) | Event |
|---|---:|---:|---:|
| 101 泥人 | 82500 | 6 | 3 |
| 女神 | 74100 | 2.5 | 3 |
| 金勾（一般） | 150000 | 5 | 3 |
| 金勾（掉寶） | 150000 | 3.7 | 3 |

Preset 為目前採用的標準值，不要求每次 Build 自動重新計算。

未來若修改 Preset，應同步提供原始測量資料及修改理由。

## 7. UI/UX Requirements

### 7.1 Page Layout

Desktop：

- 左側：參數設定。
- 右側：計算結果及比較圖表。
- 下方：資料來源與計算公式。

Mobile：

- 上方：參數設定。
- 下方：計算結果及比較圖表。
- 不應產生整頁水平捲動。

### 7.2 Language

- Default locale: zh-TW。
- UI 使用繁體中文。
- 保留 EXP/min、EXP/hour 等常用英文術語。
- Source code 使用英文命名。

### 7.3 Input Validation

- 標準 EXP/min 必須為有限且非負數值。
- 不允許 NaN 或 Infinity。
- 組隊任務完成時間必須大於0。
- 不合法的輸入應顯示錯誤。
- 不得因輸入錯誤導致整個頁面崩潰。

### 7.4 Data Transparency

每個 Preset 與組隊任務資料應標記：

- 實測。
- 實測反推。
- 估算。

提供可展開的資料來源及公式說明。

網站應註明：

「本工具為非官方 Artale 玩家工具，結果依據玩家實測及倍率模型推算。」

## 8. Testing Requirements

### 8.1 Unit Testing

計算邏輯必須為 Pure Functions，不得依賴 React、DOM 或 LocalStorage。

至少包含以下 Test Cases：

| ID | Input | Expected |
|---|---|---|
| TC-001 | 金勾一般，PQ 4x | 40000 EXP/min |
| TC-002 | 金勾掉寶，PQ 4x | 54054.054 EXP/min |
| TC-003 | 羅茱，PQ 4x | 70000 EXP/min |
| TC-004 | B=30900, W=1, C=1, H=0.25, S=100 | 30900 EXP/min |
| TC-005 | B=30900, W=2, C=3, H=0.25, S=100 | 105060 EXP/min |
| TC-006 | B=30900, W=1.5, C=2, H=0.25, S=100 | 67980 EXP/min |
| TC-007 | B=30900, W=1, C=1, H=0, S=100 | 24720 EXP/min |
| TC-008 | B=30900, W=2, C=3, H=0.25, S=150 | 157590 EXP/min |
| TC-009 | B=25805, W=1, C=1, H=0.25, S=100 | 25805 EXP/min |
| TC-010 | 野外67980，羅茱70000 | 97.1142857% |
| TC-011 | Invalid numeric input | Validation error |
| TC-012 | Change PQ multiplier | Grinding result unchanged |
| TC-013 | Change grinding multiplier | PQ result unchanged |

浮點數比較應使用合理的 tolerance。

### 8.2 Integration Testing

驗證：

- Preset 切換。
- 自訂標準效率。
- 組隊任務4倍選項。
- 野外活動與經驗券組合。
- 祈禱開關。
- 即時結果更新。
- LocalStorage 保存及恢復。
- Reset 功能。
- 損壞的 LocalStorage 資料處理。

### 8.3 E2E Testing

至少包含：

1. 使用者開啟首頁。
2. 進入經驗效率計算器。
3. 選擇組隊任務4倍。
4. 選擇三轉後暗殺者。
5. 選擇野外1.5倍。
6. 選擇2倍券。
7. 驗證野外結果為67980 EXP/min。
8. 驗證羅茱結果為70000 EXP/min。
9. 重新整理頁面。
10. 驗證設定仍然存在。

另外驗證手機版主要操作流程。

## 9. CI/CD Requirements

### 9.1 Pull Request Validation

所有 PR 必須執行：

```text
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

任一檢查失敗時，不得視為符合交付條件。

### 9.2 GitHub Pages Deployment

當 main branch 更新：

1. Install dependencies。
2. Run validation。
3. Build static website。
4. Upload Pages artifact。
5. Deploy to GitHub Pages。

必須正確處理 GitHub Pages repository subpath。

例如：

```text
https://<username>.github.io/artale-toolbox/
```

不得假設網站永遠部署於 domain root。

使用官方 GitHub Pages Actions deployment workflow。

部署權限採最小權限原則。

### 9.3 Routing

GitHub Pages 不提供一般 SPA server-side routing fallback。

MVP 可採 Hash-based routing，避免直接開啟工具網址時出現404。

Suggested routes:

```text
#/
#/tools/exp-calculator
```

## 10. Documentation Requirements

README.md 應包含：

- Project introduction。
- GitHub Pages URL。
- Local development instructions。
- Build instructions。
- Testing instructions。
- 如何新增工具。
- 如何新增或更新遊戲資料。
- Disclaimer。

docs/SPEC.md 為產品需求來源。

docs/architecture.md 記錄系統架構。

docs/data-sources.md 記錄實測及推算資料。

docs/testing-policy.md 定義測試及交付要求。

重要架構決策應透過 ADR 記錄。

AGENTS.md 應定義 AI Coding Agent 的工作規則、驗證指令及資料修改限制。

## 11. Implementation Milestones

### M1 — Repository Foundation

- Initialize repository。
- Setup React、TypeScript、Vite。
- Setup linting、testing。
- Establish documentation。
- Establish GitHub Actions。

### M2 — Calculation Engine

- Implement pure calculation functions。
- Define data schemas。
- Create initial datasets。
- Implement unit tests。
- Verify all expected results。

### M3 — EXP Calculator UI

- Implement settings panel。
- Implement Preset selection。
- Implement result summary。
- Implement comparison chart and table。
- Implement responsive layout。
- Implement LocalStorage。

### M4 — Toolbox Integration

- Implement homepage。
- Implement tool navigation。
- Integrate EXP Calculator。
- Verify GitHub Pages-compatible routing。

### M5 — Verification and Deployment

- Execute all automated tests。
- Verify desktop and mobile layouts。
- Verify production build。
- Deploy GitHub Pages。
- Complete documentation。

## 12. Definition of Done

- [ ] Toolbox 首頁可正常使用。
- [ ] EXP Calculator 可正常使用。
- [ ] 組隊任務支援1、1.5、2、3、4倍。
- [ ] 野外活動支援1、1.3、1.5、2、3、4倍。
- [ ] 支援不吃券、2倍券、3倍券。
- [ ] 支援祈禱開關。
- [ ] 支援三轉前刺客及三轉後暗殺者 Preset。
- [ ] 支援自訂標準效率。
- [ ] 支援相對擊殺效率調整。
- [ ] 計算結果符合 Specification。
- [ ] 圖表與表格即時更新。
- [ ] LocalStorage 正常保存設定。
- [ ] 手機及桌面版可正常操作。
- [ ] Unit Tests 通過。
- [ ] E2E Tests 通過。
- [ ] GitHub Actions CI 通過。
- [ ] GitHub Pages 可正常存取。
- [ ] README 及相關文件完成。
- [ ] 資料來源及估算限制清楚標示。

## 13. Agent Execution Policy

Coding Agent 必須遵守：

1. 開發前先閱讀 SPEC.md 與 AGENTS.md。
2. 先建立 Implementation Plan，再進行實作。
3. 優先完成 Calculation Engine 與 Unit Tests，再實作 UI。
4. 不得自行修改遊戲經驗倍率模型。
5. 不得將估算資料標記為實測資料。
6. 不得自行擴大 MVP Scope。
7. 發現 Specification 矛盾時，必須提出問題或記錄決策。
8. 不得為了通過測試而修改正確的 Expected Results。
9. 每個 Milestone 完成後執行對應驗證。
10. 未經授權不得直接 Push main branch 或執行正式部署。

最終交付報告必須包含：

- Implemented features。
- Modified files。
- Test results。
- Build results。
- Desktop and mobile screenshots。
- Known limitations。
- Specification deviations。
- Deployment status。

不得宣稱尚未執行的驗證已通過。

### 升級時間
為了從任務效率估算實際練等時間，依 2026-12-20 的需求，使用共用靜態 JSON 支援 Lv.1–200，原有組隊預設仍涵蓋 Lv.35–77。預選女神 Lv.51–55，沿用目前組隊倍率。組隊任務之間切換時帶入參考區間並重設進度。為比較同一目標，野外與組隊互切保留等級及進度。野外耗時以剩餘經驗除以當前野外每分鐘效率，換算秒數後向上取整，效率為零時不估算。扣除本級已取得經驗（依百分比向下取整），將剩餘經驗除以單場經驗後向上取整，乘以每場分鐘數。升級保留溢出經驗，不含等團時間。

### 練等路線規劃器
為逐段比較不同野外效率，以 route.html 作為獨立的靜態入口，避免樣式影響原計算器。使用 node scripts/preview-route.mjs 另產生離線版 Artale-Route.html。範例的 CD 效率跨級沿用，僅供操作示範。區段可沿用共用倍率或自行調整。每段只選一種方式，按累計 EXP 結轉，保留每個經驗餘額的最短耗時。全程組隊及全程野外各自從起點計算，指定區段僅限制混合方案。規劃器以瀏覽器本機儲存最後一條有效路線。
為方便在規劃途中檢查每分鐘效率，在區段設定的組隊任務旁提供單一按鈕，切換練等區段和經驗比對，保留編輯欄位以便即時比較。比對套用所選區段加成及該任務的設定時間，其餘任務用原始預設時間。
