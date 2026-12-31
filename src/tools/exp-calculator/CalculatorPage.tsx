import LevelCard from "./LevelCard";
import { useState, useEffect } from "react";
import Observation from "./Observation";
import presets from "../../data/grinding-presets.json";
import quests from "../../data/party-quests.json";
import {
  partyEvents,
  wildEvents,
  party,
  grind,
  ratio,
  validBase,
  validDuration,
} from "./calculator";
import { defaults, key, restore, type Settings } from "./settings";

const fmt = (n: number) => Math.round(n).toLocaleString("zh-TW");
const status = (s: string) =>
  s === "estimated" ? "估算" : s === "derived" ? "實測反推" : "實測";
export default function Calculator() {
  const [measuring, setMeasuring] = useState(false);
  const [s, set] = useState(restore);
  const patch = (fields: Partial<Settings>) => set({ ...s, ...fields });
  const selectedPreset = presets.find((p) => p.id === s.preset);
  const valid = s.base !== "" && validBase(+s.base);
  const rows = quests.map((q) => {
    const time = s.durations?.[q.id] ?? String(q.durationMinutes);
    const rates = validDuration(time, q.baseExpPerRun)
      ? party(q.baseExpPerRun, Number(time), s.party)
      : { minute: null, hour: null, run: null };
    return { ...q, time, ...rates };
  });
  const timesValid = rows.every((r) => r.minute !== null);
  useEffect(() => {
    if (valid && timesValid)
      try {
        localStorage.setItem(key, JSON.stringify(s));
      } catch {
        /* private browsing */
      }
  }, [s, valid, timesValid]);
  const g = grind(valid ? +s.base : 0, s.event, s.coupon, s.holy, s.speed);
  const bars = [
    ...rows,
    {
      id: "wild",
      name: "野外打怪",
      minute: g.minute,
      evidenceStatus: "custom",
    },
  ];
  const max = Math.max(1, ...bars.map((b) => b.minute ?? 0));
  function choices(name: string, field: "party" | "event" | "coupon") {
    return (
      <div role="group" aria-label={name}>
        {name}
        {field === "event" && <small>　1.3× 適用 Lv.71 以上</small>}
        <div className="segments">
          {(field === "coupon"
            ? [1, 2, 3]
            : field === "event"
              ? wildEvents
              : partyEvents
          ).map((v) => (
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
            <button
              className="link"
              onClick={() => {
                setMeasuring(false);
                set(defaults);
              }}
            >
              ↺ 還原預設
            </button>
          </h2>
          {choices("組隊任務倍率", "party")}
          <hr />
          <h3>野外打怪 · 效率來源</h3>
          <label>
            效率預設
            <select
              value={s.preset}
              onChange={(e) => {
                setMeasuring(false);
                const p = presets.find((x) => x.id === e.target.value);
                patch(
                  p
                    ? {
                        preset: p.id,
                        base: String(p.standardExpPerMinute),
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
          {selectedPreset?.notes && <p>{selectedPreset.notes}</p>}
          <label>
            標準 EXP/min <small>僅祈禱 +25%，無活動、無券</small>
            <input
              type="number"
              min="0"
              step="any"
              value={selectedPreset ? Math.round(+s.base) : s.base}
              onChange={(e) =>
                patch({ base: e.target.value, preset: "custom" })
              }
            />
          </label>
          {!valid && (
            <strong role="alert">請輸入非負且在可計算範圍內的數字</strong>
          )}
          <button
            className="history"
            aria-expanded={measuring}
            onClick={() => setMeasuring(!measuring)}
          >
            {measuring ? "收起實測紀錄" : "從實測反推標準效率"}
          </button>
          {measuring && (
            <Observation
              apply={(base) => {
                patch({ base: String(base), preset: "custom" });
                setMeasuring(false);
              }}
            />
          )}
          <hr />
          <h3>野外打怪 · 模擬加成</h3>
          <p>先扣除標準值中的祈禱，再套用以下設定。祈禱只計算一次。</p>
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
            onClick={() => {
              setMeasuring(false);
              set({ ...defaults, party: 3, event: 2 });
            }}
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
              總經驗倍率 <em>{Number(g.total.toFixed(2))}×</em>　 相對僅祈禱{" "}
              <em>{Number(g.relative.toFixed(2))}×</em>
            </div>
          </section>
          <LevelCard
            wildRate={valid ? g.minute : null}
            rows={rows}
            goal={s.goal}
            event={s.party}
            change={(goal) => patch({ goal })}
          />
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
                  <div style={{ width: ((b.minute ?? 0) / max) * 100 + "%" }} />
                </div>
                <strong>
                  {b.minute === null || (!valid && b.id === "wild")
                    ? "—"
                    : fmt(b.minute)}
                </strong>
              </div>
            ))}
          </section>
          <section className="card">
            <h2>
              <b>▤</b> 組隊任務明細
              <label className="time-toggle">
                <input
                  type="checkbox"
                  checked={s.durations !== null}
                  onChange={(e) =>
                    patch({
                      durations: e.target.checked
                        ? Object.fromEntries(
                            quests.map((q) => [
                              q.id,
                              String(q.durationMinutes),
                            ]),
                          )
                        : null,
                    })
                  }
                />
                自訂時間
              </label>
            </h2>
            {!timesValid && <p role="alert">請輸入大於 0 且可計算的分鐘數。</p>}
            <table>
              <thead>
                <tr>
                  <th>任務 / 參考等級</th>
                  <th>分鐘/場</th>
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
                    <td>
                      {s.durations ? (
                        <input
                          className="minutes"
                          type="number"
                          step="any"
                          min="0"
                          aria-label={r.name + " 每場分鐘數"}
                          aria-invalid={r.minute === null}
                          value={r.time}
                          onChange={(e) =>
                            patch({
                              durations: {
                                ...s.durations,
                                [r.id]: e.target.value,
                              },
                            })
                          }
                        />
                      ) : (
                        r.time
                      )}
                    </td>
                    <td>{r.minute === null ? "—" : fmt(r.minute)}</td>
                    <td>{r.hour === null ? "—" : fmt(r.hour)}</td>
                    <td>
                      {valid && r.minute !== null
                        ? ratio(g.minute, r.minute).toFixed(1) + "%"
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              {s.durations
                ? "可輸入小數分鐘，取消勾選會恢復所有預設時間。"
                : "每場採用預設估算時間，勾選「自訂時間」可逐項調整。"}
            </p>
            <p>
              野外比值高於 100%
              表示野外較快。等級僅供練等參考，實際入場限制以遊戲為準。
            </p>
          </section>
        </article>
      </div>
      <details className="card">
        <summary>資料來源與計算公式</summary>
        <p>以下標準值由玩家練功紀錄換算，統一為僅含祈禱 +25% 的每分鐘經驗。</p>
        {presets.map((p) => (
          <p key={p.id}>
            {p.name}　{fmt(p.standardExpPerMinute)} EXP/min（
            {status(p.evidenceStatus)}）{p.notes}
          </p>
        ))}
        <p>
          實測反推標準值 ＝ 獲得經驗 ÷ 實測分鐘 ÷ 實測總倍率 ×
          1.25。以實測時的擊殺速度為 100%。
        </p>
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
