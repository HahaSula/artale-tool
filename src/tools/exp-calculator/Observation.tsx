import { useState } from "react";
import { wildEvents, inferStandard } from "./calculator";

export default function Observation({
  apply,
}: {
  apply: (base: number) => void;
}) {
  const [exp, setExp] = useState("");
  const [minutes, setMinutes] = useState("1");
  const [event, setEvent] = useState(1);
  const [coupon, setCoupon] = useState(1);
  const [holy, setHoly] = useState(false);
  const base =
    exp === "" ? null : inferStandard(+exp, +minutes, event, coupon, holy);
  return (
    <section className="observation" aria-label="實測紀錄">
      <p>填入練功期間獲得的經驗。已知 EXP/min 時，時間填 1 分鐘即可。</p>
      <div className="pair">
        <label>
          獲得 EXP
          <input
            type="number"
            min="0"
            step="any"
            placeholder="總經驗"
            value={exp}
            onChange={(e) => setExp(e.target.value)}
          />
        </label>
        <label>
          實測分鐘
          <input
            type="number"
            min="0"
            step="any"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          />
        </label>
      </div>
      <div className="pair">
        <label>
          實測活動
          <select value={event} onChange={(e) => setEvent(+e.target.value)}>
            {wildEvents.map((v) => (
              <option key={v} value={v}>
                {v}×
              </option>
            ))}
          </select>
        </label>
        <label>
          實測經驗券
          <select value={coupon} onChange={(e) => setCoupon(+e.target.value)}>
            {[1, 2, 3].map((v) => (
              <option key={v} value={v}>
                {v === 1 ? "不使用" : v + " 倍券"}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        實測時有祈禱 +25%
        <input
          type="checkbox"
          role="switch"
          checked={holy}
          onChange={(e) => setHoly(e.target.checked)}
        />
      </label>
      {base === null ? (
        (exp !== "" || !(+minutes > 0)) && (
          <p role="alert">
            經驗須為非負數，分鐘須大於 0，且數值須在可計算範圍內。
          </p>
        )
      ) : (
        <p aria-live="polite">
          反推標準值{" "}
          <em>
            {base.toLocaleString("zh-TW", { maximumFractionDigits: 2 })} EXP/min
          </em>
        </p>
      )}
      <p>套用後以這次的擊殺速度為 100%，保留下方模擬設定。</p>
      <button
        disabled={base === null}
        onClick={() => base !== null && apply(base)}
      >
        套用標準值
      </button>
    </section>
  );
}
