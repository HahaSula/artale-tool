import {
  estimateGrinding,
  estimateLevel,
  firstLevel,
  lastLevel,
  formatTime,
} from "./level";
import { goalFor, type Settings } from "./settings";
import data from "../../data/level-exp.json";

type Row = {
  id: string;
  name: string;
  time: string;
  run: number | null;
  recommendedLevelRange: { min: number; max: number };
  evidenceStatus: string;
};
export default function LevelCard({
  rows,
  wildRate,
  goal,
  change,
  event,
}: {
  rows: Row[];
  wildRate: number | null;
  goal: Settings["goal"];
  change: (goal: Settings["goal"]) => void;
  event: number;
}) {
  const quest = rows.find((q) => q.id === goal.id);
  const percent = goal.percent === "" ? NaN : +goal.percent;
  const estimate = quest
    ? estimateLevel(
        +goal.start,
        +goal.target,
        percent,
        quest.run ?? 0,
        +quest.time,
      )
    : estimateGrinding(+goal.start, +goal.target, percent, wildRate ?? 0);
  return (
    <section className="card level" aria-label="升級時間">
      <h2>
        <b>↗</b> 升級時間
        <small>{quest ? "組隊 " + event + "×" : "野外打怪"}</small>
      </h2>
      <div className="goal">
        <label>
          練等方式
          <select
            value={goal.id}
            onChange={(e) =>
              change(
                !quest || e.target.value === "wild"
                  ? { ...goal, id: e.target.value }
                  : goalFor(e.target.value),
              )
            }
          >
            <option value="wild">野外打怪</option>
            {rows.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name}
                {q.evidenceStatus === "estimated" ? "（估算）" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>
          目前等級
          <input
            type="number"
            min={firstLevel}
            max={lastLevel - 1}
            value={goal.start}
            onChange={(e) => change({ ...goal, start: e.target.value })}
          />
        </label>
        <label>
          本級進度 (%)
          <input
            type="number"
            min="0"
            step="any"
            value={goal.percent}
            onChange={(e) => change({ ...goal, percent: e.target.value })}
          />
        </label>
        <label>
          目標等級
          <input
            type="number"
            min={firstLevel + 1}
            max={lastLevel}
            value={goal.target}
            onChange={(e) => change({ ...goal, target: e.target.value })}
          />
        </label>
      </div>
      {estimate ? (
        <>
          <div className="eta" aria-live="polite">
            <strong>{formatTime(estimate.seconds)}</strong>
            {estimate.runs !== null && (
              <span>{estimate.runs.toLocaleString()} 場</span>
            )}
          </div>
          <p>
            還需 {estimate.required.toLocaleString("zh-TW")} EXP　·　
            {quest ? (
              <>
                每場 {quest.run?.toLocaleString("zh-TW")} EXP / {quest.time}{" "}
                分鐘
              </>
            ) : (
              <>{Math.round(wildRate ?? 0).toLocaleString("zh-TW")} EXP/min</>
            )}
          </p>
        </>
      ) : (
        <p role="alert">
          {!quest && !wildRate
            ? "請設定大於 0 的野外打怪效率。"
            : quest?.run === null
              ? "請在任務明細修正每場時間。"
              : `請輸入 Lv.${firstLevel}–${lastLevel} 的整數等級，目標須高於目前等級，進度須介於 0% 到未滿 100%。`}
        </p>
      )}
      <p>
        依
        <a href={data.source} target="_blank" rel="noreferrer">
          社群經驗表
        </a>
        估算，
        {quest
          ? "按完整場次計算，不含等團時間。"
          : "假設全程維持目前的野外效率，不含休息時間。"}
      </p>
    </section>
  );
}
