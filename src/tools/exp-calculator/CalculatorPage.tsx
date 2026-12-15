import { useState, useEffect } from "react";
import presets from "../../data/grinding-presets.json";
import quests from "../../data/party-quests.json";
import { events, party, grind, ratio, validBase } from "./calculator";
import { defaults, key, restore, type Settings } from "./settings";

const fmt = (n: number) => Math.round(n).toLocaleString("zh-TW");
const status = (s: string) =>
  s === "estimated" ? "估算" : s === "derived" ? "實測反推" : "實測";
export default function Calculator() {
  const [s, set] = useState(restore);
  const patch = (fields: Partial<Settings>) => set({ ...s, ...fields });
  const valid = s.base !== "" && validBase(+s.base);
  useEffect(() => {
    if (valid)
      try {
        localStorage.setItem(key, JSON.stringify(s));
      } catch {
        /* private browsing */
      }
  }, [s, valid]);
  const g = grind(valid ? +s.base : 0, s.event, s.coupon, s.holy, s.speed);
  const rows = quests.map((q) => ({
    ...q,
    ...party(q.baseExpPerRun, q.durationMinutes, s.party),
  }));
  const bars = [
    ...rows,
    {
      id: "wild",
      name: "野外打怪",
      minute: g.minute,
      evidenceStatus: "custom",
    },
  ];
  const max = Math.max(...bars.map((b) => b.minute));
  function choices(name: string, field: "party" | "event" | "coupon") {
    return (
      <div role="group" aria-label={name}>
        {name}
        <div className="segments">
          {(field === "coupon" ? [1, 2, 3] : events).map((v) => (
            <button
              key={v}
              aria-pressed={s[field] === v}
              onClick={() => patch({ [field]: v })}
            >
              {field === "coupon"
                ? v === 1
                  ? "不使用"
                  : v + " 倍券"
                : v + "×"}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="layout">
        <aside className="card">
          <h2>
            <b>☷</b> 參數設定
            <button className="link" onClick={() => set(defaults)}>
              ↺ 還原預設
            </button>
          </h2>
          {choices("組隊任務倍率", "party")}
          <hr />
          <h3>野外打怪</h3>
          <label>
            效率預設
            <select
              value={s.preset}
              onChange={(e) => {
                const p = presets.find((x) => x.id === e.target.value);
                patch(
                  p
                    ? {
                        preset: p.id,
                        base: String(p.standardExpPerMinute),
                        job: p.className,
                        map: p.mapName,
                      }
                    : { preset: "custom" },
                );
              }}
            >
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}（{status(p.evidenceStatus)}）
                </option>
              ))}
              <option value="custom">自訂</option>
            </select>
          </label>
          <label>
            標準 EXP/min <small>僅含祈禱 +25%</small>
            <input
              type="number"
              min="0"
              step="any"
              value={s.base}
              onChange={(e) =>
                patch({ base: e.target.value, preset: "custom" })
              }
            />
          </label>
          {!valid && (
            <strong role="alert">請輸入非負且在可計算範圍內的數字</strong>
          )}
          {s.preset === "custom" && (
            <div className="pair">
              <label>
                職業
                <input
                  value={s.job}
                  onChange={(e) => patch({ job: e.target.value })}
                />
              </label>
              <label>
                地圖
                <input
                  value={s.map}
                  onChange={(e) => patch({ map: e.target.value })}
                />
              </label>
            </div>
          )}
          {choices("野外活動倍率", "event")}
          {choices("經驗券", "coupon")}
          <label>
            祈禱 <span>+25%</span>
            <input
              type="checkbox"
              role="switch"
              checked={s.holy}
              onChange={(e) => patch({ holy: e.target.checked })}
            />
          </label>
          <label>
            相對擊殺效率 <output>{s.speed}%</output>
            <input
              type="range"
              min="50"
              max="200"
              step="5"
              value={s.speed}
              onChange={(e) => patch({ speed: +e.target.value })}
            />
          </label>
          <button
            className="history"
            onClick={() => set({ ...defaults, party: 3, event: 2 })}
          >
            套用歷史活動設定 · 組隊 3× / 野外 2×
          </button>
        </aside>
        <article>
          <section className="card results" aria-live="polite">
            <h2>
              <b>✦</b> 野外打怪效率
            </h2>
            <div className="metrics">
              {[g.minute, g.half, g.hour].map((n, i) => (
                <div key={i}>
                  <small>{["EXP/min", "EXP/30min", "EXP/hour"][i]}</small>
                  <div>{valid ? fmt(n) : "—"}</div>
                </div>
              ))}
            </div>
            <div className="bonus">
              總經驗倍率 <em>{g.total}×</em>　 相對僅祈禱 <em>{g.relative}×</em>
            </div>
          </section>
          <section className="card">
            <h2>
              <b>▥</b> 經驗效率比較<small>EXP/min</small>
            </h2>
            {bars.map((b) => (
              <div className={"bar " + b.id} key={b.id}>
                <span>
                  {b.name}
                  {b.evidenceStatus === "estimated" && <mark>估算</mark>}
                </span>
                <div>
                  <div style={{ width: (b.minute / max) * 100 + "%" }} />
                </div>
                <strong>
                  {!valid && b.id === "wild" ? "—" : fmt(b.minute)}
                </strong>
              </div>
            ))}
          </section>
          <section className="card">
            <h2>
              <b>▤</b> 組隊任務明細
            </h2>
            <table>
              <thead>
                <tr>
                  <th>任務 / 參考等級</th>
                  <th>EXP/min</th>
                  <th>EXP/hour</th>
                  <th>野外比值</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      {r.name}
                      <small>
                        Lv.{r.recommendedLevelRange.min}–
                        {r.recommendedLevelRange.max} ·{" "}
                        {status(r.evidenceStatus)}
                      </small>
                    </td>
                    <td>{fmt(r.minute)}</td>
                    <td>{fmt(r.hour)}</td>
                    <td>
                      {valid ? ratio(g.minute, r.minute).toFixed(1) + "%" : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              野外比值高於 100%
              表示野外較快。等級僅供練等參考，實際入場限制以遊戲為準。
            </p>
          </section>
        </article>
      </div>
      <details className="card">
        <summary>資料來源與計算公式</summary>
        <p>
          玩家實測的刺客與暗殺者 CD
          紀錄經反推後，採用以下標準值。兩者皆非僅含祈禱時直接實測。
        </p>
        {presets.map((p) => (
          <p key={p.id}>
            {p.name}　{fmt(p.standardExpPerMinute)} EXP/min（
            {status(p.evidenceStatus)}）
          </p>
        ))}
        <p>
          野外每分鐘經驗 ＝ 標準值 ÷ 1.25 ×（活動倍率 ＋ 券倍率 − 1 ＋
          祈禱加成）× 擊殺效率。無券以 1 倍計，祈禱加成為 0 或 0.25。
        </p>
        <p>
          任務每分鐘經驗 ＝ 單場基礎經驗 × 組隊倍率 ÷ 分鐘。野外比值 ＝
          野外每分鐘經驗 ÷ 任務每分鐘經驗 × 100%。
        </p>
        {quests.map((q) => (
          <p key={q.id}>
            {q.name}　{fmt(q.baseExpPerRun)} EXP / {q.durationMinutes} 分鐘（
            {status(q.evidenceStatus)}）
          </p>
        ))}
        <a href="https://github.com/HahaSula/artale-tool/blob/main/docs/data-sources.md">
          原始觀測紀錄 ↗
        </a>
      </details>
    </>
  );
}
