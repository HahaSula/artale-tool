import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import Forest from "./Forest";
import Observation from "./tools/exp-calculator/Observation";
import { partyEvents, wildEvents } from "./tools/exp-calculator/calculator";
import { formatTime } from "./tools/exp-calculator/level";
import quests from "./data/party-quests.json";
import presets from "./data/grinding-presets.json";
import {
  compareStep,
  sample,
  leg,
  calculate,
  type Plan,
  type Boost,
  type Leg,
  type Mode,
} from "./tools/route";
import "./style.css";
import "./route.css";

const key = "artale.routes.preview.1";
function restore(): Plan {
  try {
    const plan = JSON.parse(localStorage.getItem(key) ?? "null");
    calculate(plan);
    return plan;
  } catch {
    return sample;
  }
}
const fmt = (n: number) => Math.round(n).toLocaleString("zh-TW");
const duration = (s: number) =>
  s === 0 ? "0 分" : formatTime(Math.ceil(s - 1e-8) || 1);
function Boosts({ value: b, set }: { value: Boost; set: (b: Boost) => void }) {
  return (
    <div className="boosts">
      {(["pq", "event", "coupon"] as const).map((k, i) => (
        <label key={k}>
          {["組隊倍率", "野外活動", "經驗券"][i]}
          <select
            value={b[k]}
            onChange={(e) => set({ ...b, [k]: +e.target.value })}
          >
            {(i === 2 ? [1, 2, 3] : i === 1 ? wildEvents : partyEvents).map(
              (n) => (
                <option key={n} value={n}>
                  {i === 2 ? (n === 1 ? "無券" : n + " 倍券") : n + "×"}
                </option>
              ),
            )}
          </select>
        </label>
      ))}
      <label>
        祈禱
        <select
          value={Number(b.holy)}
          onChange={(e) => set({ ...b, holy: !!+e.target.value })}
        >
          <option value="1">+25%</option>
          <option value="0">關閉</option>
        </select>
      </label>
      {b.event === 1.3 && (
        <p style={{ gridColumn: "1/-1" }}>
          1.3× 適用 Lv.71 以上。跨等級時請在 Lv.71 分段設定。
        </p>
      )}
      <label className="speed">
        擊殺效率 <output>{b.speed}%</output>
        <input
          type="range"
          min="50"
          max="200"
          step="5"
          value={b.speed}
          onChange={(e) => set({ ...b, speed: +e.target.value })}
        />
      </label>
    </div>
  );
}
function Comparison({
  plan,
  result,
  index,
  select,
}: {
  plan: Plan;
  result: ReturnType<typeof calculate>;
  index: number;
  select: (i: number) => void;
}) {
  const step = result.steps[index],
    current = plan.legs[index];
  const rows = compareStep(step, +current.time);
  const { b, rate } = step;
  const bars = [
    ...rows,
    {
      id: "wild",
      name: "野外打怪",
      minute: rate,
      evidenceStatus: "derived",
      selected: false,
    },
  ];
  const max = Math.max(...bars.map((r) => r.minute));
  const selected = rows.find((r) => r.selected)!;
  return (
    <section className="reference" aria-label="經驗比對">
      <div className="card refHead">
        <label>
          比對區段
          <select value={index} onChange={(e) => select(+e.target.value)}>
            {result.steps.map((r, i) => (
              <option key={i} value={i}>
                {i + 1}. Lv.{r.from} → {plan.legs[i].end} · {r.q.name}
              </option>
            ))}
          </select>
        </label>
        <div>
          <strong>
            組隊 {b.pq}×　·　野外 {b.event}×
          </strong>
          <p>
            {b.coupon === 1 ? "無券" : b.coupon + " 倍券"} ·{" "}
            {b.holy ? "祈禱 +25%" : "無祈禱"} · 擊殺效率 {b.speed}%
          </p>
        </div>
      </div>
      <div className="refGrid">
        <section className="card">
          <h2>
            經驗效率比較<small>EXP/min</small>
          </h2>
          {bars.map((r) => (
            <div
              key={r.id}
              className={"bar " + r.id + (r.selected ? " chosen" : "")}
            >
              <span>
                {r.name}
                {r.evidenceStatus === "estimated" && <mark>估算</mark>}
              </span>
              <div>
                <div style={{ width: (r.minute / max) * 100 + "%" }} />
              </div>
              <strong>{fmt(r.minute)}</strong>
            </div>
          ))}
          <p className="refNote">
            本段任務為 {selected.name}，每場 {selected.time}{" "}
            分鐘。其他任務使用預設時間，等級僅供參考。
          </p>
        </section>
        <section className="card">
          <h2>
            本段數值
            <small>
              Lv.{step.from} → {current.end}
            </small>
          </h2>
          <table>
            <thead>
              <tr>
                <th>練等方式</th>
                <th>EXP/min</th>
                <th>EXP/hour</th>
                <th>野外比值</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={r.selected ? "chosen" : ""}>
                  <td>
                    {r.name}
                    <small>
                      {r.time} 分 / 場 ·{" "}
                      {r.evidenceStatus === "estimated" ? "估算" : "反推"}
                    </small>
                  </td>
                  <td>{fmt(r.minute)}</td>
                  <td>{fmt(r.hour)}</td>
                  <td>{r.relative.toFixed(1)}%</td>
                </tr>
              ))}
              <tr className="wild">
                <td>野外打怪</td>
                <td>{fmt(rate)}</td>
                <td>{fmt(rate * 60)}</td>
                <td>基準</td>
              </tr>
            </tbody>
          </table>
          <p>野外比值超過 100% 表示野外打怪較快。</p>
        </section>
      </div>
    </section>
  );
}
function App() {
  const [comparing, view] = useState(false);
  const [mobile, setMobile] = useState(
    () => matchMedia("(max-width:820px)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(max-width:820px)");
    const sync = () => setMobile(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  function toggleComparison() {
    view(!comparing);
    requestAnimationFrame(() => {
      const target = document.querySelector(
        mobile ? ".compareToggle" : ".workspace",
      );
      if (target && (mobile || target.getBoundingClientRect().top < 0))
        target.scrollIntoView({ block: "start" });
    });
  }
  const [p, set] = useState(restore);
  const [active, open] = useState(0);
  const [saved, save] = useState(true);
  const [measure, show] = useState(false);
  const [shared, expand] = useState(false);
  let result: ReturnType<typeof calculate> | undefined;
  let error = "";
  try {
    result = calculate(p);
  } catch (e) {
    error = (e as Error).message;
  }
  useEffect(() => {
    if (!error)
      try {
        localStorage.setItem(key, JSON.stringify(p));
        save(true);
      } catch {
        save(false);
      }
  }, [p, error]);
  const patch = (fields: Partial<Plan>) => set({ ...p, ...fields });
  const change = (index: number, fields: Partial<Leg>) =>
    patch({
      legs: p.legs.map((l, i) => (index === i ? { ...l, ...fields } : l)),
    });
  const last = +p.legs[p.legs.length - 1].end;
  const fixed = p.legs.some((l) => l.mode !== "auto");
  function focus(i: number) {
    open(i);
    show(false);
    requestAnimationFrame(() => {
      const mobile = matchMedia("(max-width:820px)").matches;
      const target = document.querySelector(mobile ? "#stage-" + i : "aside");
      if (target && (mobile || target.getBoundingClientRect().top < 0))
        target.scrollIntoView({ block: "start" });
    });
  }
  const comparison =
    comparing &&
    (result ? (
      <Comparison
        plan={p}
        result={result}
        index={active}
        select={(i) => {
          open(i);
          show(false);
        }}
      />
    ) : (
      <div className="card reference">{error}</div>
    ));
  function add() {
    const next = quests.find(
      (q) =>
        q.recommendedLevelRange.min <= last &&
        q.recommendedLevelRange.max > last,
    );
    const end = next?.recommendedLevelRange.max ?? Math.min(last + 5, 200);
    const previous = p.legs[p.legs.length - 1];
    patch({
      legs: [
        ...p.legs,
        { ...leg(end, next?.id ?? previous.id), base: previous.base },
      ],
    });
    focus(p.legs.length);
  }
  return (
    <>
      <header>
        <nav>
          {location.protocol === "file:" ? (
            <strong>
              <i>✦</i> Artale <span>Toolbox</span>
            </strong>
          ) : (
            <a href="./" aria-label="回到工具箱首頁">
              <i>✦</i> Artale <span>Toolbox</span>
            </a>
          )}
          <small>
            {error
              ? "修改尚未儲存"
              : saved
                ? "✓ 已儲存在此瀏覽器"
                : "僅保留本次設定"}
          </small>
        </nav>
      </header>
      <main>
        <section className="hero">
          <Forest />
          <small>ARTALE　/　ROUTE PLANNER</small>
          <h1>練等路線規劃器</h1>
          <p>逐段調整野外效率，找出整條路線最快的練法。</p>
        </section>
        <div>
          <div className="heading">
            <h2>
              Lv.{p.start} → {last || "—"}{" "}
              <small>
                {p.legs.length} 個區段
                {result ? "　·　" + fmt(result.required) + " EXP" : ""}
              </small>
            </h2>
            <button
              className="link"
              onClick={() => {
                if (confirm("還原範例會取代目前路線，確定繼續？")) {
                  set(sample);
                  focus(0);
                }
              }}
            >
              ↺ 還原範例
            </button>
          </div>
          <div className="totals" aria-live="polite">
            {(["mixed", "party", "wild"] as const).map((k, i) => (
              <section className={"card " + k} key={k}>
                <div>
                  {
                    [fixed ? "依指定方式" : "最快組合", "全程組隊", "全程野外"][
                      i
                    ]
                  }
                </div>
                <strong>{result ? duration(result[k].total) : "—"}</strong>
                <div className="track">
                  <div
                    style={{
                      width: result
                        ? (100 * result[k].total) /
                            Math.max(
                              1,
                              result.party.total,
                              result.wild.total,
                              result.mixed.total,
                            ) +
                          "%"
                        : "0%",
                    }}
                  />
                </div>
              </section>
            ))}
          </div>
          <section className="card common">
            <div className="heading">
              <label>
                起始等級
                <input
                  type="number"
                  value={p.start}
                  onChange={(e) => patch({ start: e.target.value })}
                />
              </label>
              <label>
                本級進度 %
                <input
                  type="number"
                  step="any"
                  value={p.percent}
                  onChange={(e) => patch({ percent: e.target.value })}
                />
              </label>
              <button aria-expanded={shared} onClick={() => expand(!shared)}>
                共用加成　組隊 {p.shared.pq}× · 野外 {p.shared.event}×　
                {shared ? "▴" : "▾"}
              </button>
            </div>
            {shared && (
              <>
                <Boosts value={p.shared} set={(b) => patch({ shared: b })} />
                <p>只套用到沿用共用加成的區段，各段的標準效率維持不變。</p>
              </>
            )}
          </section>
          {error && <p role="alert">{error}</p>}
          <div className={comparing ? "workspace comparing" : "workspace"}>
            {!mobile && comparison}
            <div className="routeList">
              <div className="heading">
                <h2>練等區段</h2>
                <button
                  className="add"
                  disabled={!!error || last >= 200}
                  onClick={add}
                >
                  ＋ 新增區段
                </button>
              </div>
              {p.legs.map((l, i) => {
                const q = quests.find((q) => q.id === l.id)!;
                const prev = p.legs[i - 1],
                  from = prev?.end ?? p.start;
                const step = result?.steps[i],
                  row = result?.mixed.choices[i];
                const selected = i === active;
                const update = (v: Partial<Leg>) => change(i, v);
                const preset = presets.find(
                  (x) => x.standardExpPerMinute === +l.base,
                );
                const boost = l.boost ?? p.shared;
                return (
                  <div
                    id={"stage-" + i}
                    key={i}
                    className={"stage " + (selected ? "selected" : "")}
                  >
                    <button
                      className="pick"
                      aria-expanded={selected}
                      onClick={() => focus(i)}
                    >
                      <div className="stageHead">
                        <span className="idx">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <strong>
                          Lv.{from} → {l.end || "—"}
                        </strong>
                        <span className={"tag " + row?.kind}>
                          {row
                            ? row.needed === 0
                              ? "已達標"
                              : (l.mode === "auto" ? "自動" : "指定") +
                                " · " +
                                (row.kind === "wild" ? "野外" : "組隊")
                            : "待設定"}
                        </span>{" "}
                        <span>›</span>
                      </div>
                      <div className="compare">
                        <div>
                          <small>
                            {q.name}
                            {q.evidenceStatus === "estimated"
                              ? "（估算）"
                              : ""}{" "}
                            · {step ? fmt(step.pq.minute) : "—"} EXP/min
                          </small>
                          <strong>{row ? duration(row.partyTime) : "—"}</strong>
                        </div>
                        <div>
                          <small>
                            野外 · {step ? fmt(step.rate) : "—"} EXP/min
                          </small>
                          <strong>{row ? duration(row.wildTime) : "—"}</strong>
                        </div>
                      </div>
                    </button>
                    {selected && (
                      <aside
                        className="card editor"
                        key={i}
                        style={{ gridRow: "1 / span " + (p.legs.length + 1) }}
                      >
                        <div className="heading">
                          <h2>
                            <b>{String(i + 1).padStart(2, "0")}</b> 區段設定
                          </h2>
                          <button
                            className="link"
                            disabled={p.legs.length === 1}
                            onClick={() => {
                              if (confirm("只保留此段並移除其他區段？")) {
                                patch({
                                  legs: [l],
                                  start: from,
                                  percent: i ? "0" : p.percent,
                                });
                                focus(0);
                              }
                            }}
                          >
                            只留此段
                          </button>
                          <button
                            className="link"
                            disabled={p.legs.length === 1}
                            onClick={() => {
                              patch({ legs: p.legs.filter((_, n) => n !== i) });
                              focus(Math.max(0, i - 1));
                            }}
                          >
                            移除區段
                          </button>
                        </div>
                        <div className="pair">
                          <label>
                            起始等級
                            <input readOnly value={from} />
                          </label>
                          <label>
                            目標等級
                            <input
                              type="number"
                              value={l.end}
                              onChange={(e) => update({ end: e.target.value })}
                            />
                          </label>
                        </div>
                        <div className="segments">
                          {(["auto", "party", "wild"] as Mode[]).map((m, n) => (
                            <button
                              key={m}
                              aria-pressed={m === l.mode}
                              onClick={() => update({ mode: m })}
                            >
                              {["自動", "組隊", "野外"][n]}
                            </button>
                          ))}
                        </div>
                        <hr />
                        <h3>
                          組隊任務 <small>{row ? row.runs + " 場" : ""}</small>
                          <button
                            className="compareToggle"
                            onClick={toggleComparison}
                            aria-expanded={comparing}
                          >
                            {comparing ? "← 練等區段" : "▥ 經驗比對"}
                          </button>
                        </h3>
                        {mobile && comparison}
                        <div className="pair">
                          <label>
                            任務
                            <select
                              value={l.id}
                              onChange={(e) =>
                                update({
                                  id: e.target.value,
                                  time: String(
                                    quests.find((x) => x.id === e.target.value)!
                                      .durationMinutes,
                                  ),
                                })
                              }
                            >
                              {quests.map((x) => (
                                <option key={x.id} value={x.id}>
                                  {x.name}
                                  {x.evidenceStatus === "estimated"
                                    ? " · 估算"
                                    : ""}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            每場分鐘
                            <input
                              type="number"
                              step="any"
                              value={l.time}
                              onChange={(e) => update({ time: e.target.value })}
                            />
                          </label>
                        </div>
                        <p>
                          參考 Lv.{q.recommendedLevelRange.min}–
                          {q.recommendedLevelRange.max} ·{" "}
                          {q.evidenceStatus === "estimated"
                            ? "估算"
                            : "實測反推"}{" "}
                          {step && " · " + fmt(step.pq.minute) + " EXP/min"}
                        </p>
                        <hr />
                        <h3 className="outdoor">
                          野外打怪{" "}
                          {prev && (
                            <button
                              className="link"
                              onClick={() =>
                                update({
                                  base: prev.base,
                                  boost: {
                                    ...boost,
                                    event: (prev.boost ?? p.shared).event,
                                    coupon: (prev.boost ?? p.shared).coupon,
                                    holy: (prev.boost ?? p.shared).holy,
                                    speed: (prev.boost ?? p.shared).speed,
                                  },
                                })
                              }
                            >
                              複製上段野外設定
                            </button>
                          )}
                        </h3>
                        <label>
                          效率預設
                          <select
                            value={preset?.id ?? "custom"}
                            onChange={(e) =>
                              update({
                                base: String(
                                  presets.find((x) => x.id === e.target.value)
                                    ?.standardExpPerMinute ?? "",
                                ),
                              })
                            }
                          >
                            {presets.map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.name}（
                                {x.evidenceStatus === "estimated"
                                  ? "估算"
                                  : "反推"}
                                ）
                              </option>
                            ))}
                            <option value="custom">自訂</option>
                          </select>
                        </label>
                        {preset?.notes && <p>{preset.notes}</p>}
                        <label>
                          標準 EXP/min <small>僅含祈禱 +25%</small>
                          <input
                            type="number"
                            step="any"
                            value={preset ? Math.round(+l.base) : l.base}
                            onChange={(e) => update({ base: e.target.value })}
                          />
                        </label>
                        <div className="heading calc">
                          <em>{step ? fmt(step.rate) : "—"} EXP/min</em>
                          <button
                            className="link"
                            onClick={() => show(!measure)}
                          >
                            {measure ? "收起反推" : "從實測反推"}
                          </button>
                        </div>
                        {measure && (
                          <Observation
                            apply={(base) => {
                              update({ base: String(base) });
                              show(false);
                            }}
                          />
                        )}
                        <hr />
                        <label className="switch">
                          本段獨立加成
                          <input
                            type="checkbox"
                            role="switch"
                            checked={!!l.boost}
                            onChange={(e) =>
                              update({
                                boost: e.target.checked
                                  ? { ...p.shared }
                                  : null,
                              })
                            }
                          />
                        </label>
                        {l.boost ? (
                          <Boosts
                            value={l.boost}
                            set={(b) => update({ boost: b })}
                          />
                        ) : (
                          <p>
                            沿用共用設定 · 活動 {boost.event}× ·{" "}
                            {boost.coupon === 1
                              ? "無券"
                              : boost.coupon + " 倍券"}{" "}
                            · {boost.holy ? "有祈禱" : "無祈禱"} · 擊殺{" "}
                            {boost.speed}%
                          </p>
                        )}
                        {row && (
                          <p>
                            本段尚需 {fmt(row.needed)} EXP，結轉{" "}
                            {fmt(row.carry)} EXP。
                          </p>
                        )}
                      </aside>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <details className="card" open={!comparing}>
          <summary>估算方式與資料來源</summary>
          <p>
            範例把刺客、暗殺者的 CD
            實測反推值延用到其他等級，請依自己的練功紀錄修正。等級區間僅供參考，未驗證任務入場資格。
          </p>
          <p>
            每段選一種練法。組隊按完整場次結算，溢出經驗帶入下一段。野外依當段效率連續計算。自動模式會在指定條件下找總時間最短的組合，不含等團與移動。每段兩種耗時以目前路線進入該段的剩餘需求比較，總計使用未取整的時間。
          </p>
          <p>
            等級需求參考{" "}
            <a href="https://wiki.artale.cc/tw/exp/">Artale Wiki</a> 和{" "}
            <a href="https://mapleartale.com/exp-table/">Artale 中文網</a>
            ，尚未逐級實測。
          </p>
        </details>
        <footer>
          本工具為非官方 Artale 玩家工具，結果依據玩家實測及倍率模型推算。
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
