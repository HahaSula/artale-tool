import levels from "../data/level-exp.json";
import quests from "../data/party-quests.json";
import presets from "../data/grinding-presets.json";
import {
  party,
  grind,
  ratio,
  validBase,
  validDuration,
  partyEvents,
  wildEvents,
} from "./exp-calculator/calculator";

export const shared = { pq: 4, event: 2, coupon: 1, holy: true, speed: 100 };
export type Boost = typeof shared;
export type Mode = "auto" | "party" | "wild";
export function leg(end: number, id: string, preset = 0) {
  const q = quests.find((q) => q.id === id)!;
  return {
    end: String(end),
    id,
    time: String(q.durationMinutes),
    base: String(presets[preset].standardExpPerMinute),
    boost: null as Boost | null,
    mode: "auto" as Mode,
  };
}
export const sample = {
  start: "51",
  percent: "0",
  shared,
  legs: [
    leg(55, "goddess"),
    leg(65, "normal"),
    leg(70, "loot"),
    leg(71, "loot", 1),
    leg(77, "romeo", 1),
  ],
};
export type Plan = typeof sample;
export type Leg = ReturnType<typeof leg>;
const cumulative: Record<number, number> = levels.cumulativeExp;
const next: Record<number, number> = levels.expToNext;
function validBoost(b: Boost) {
  return (
    partyEvents.includes(b.pq) &&
    wildEvents.includes(b.event) &&
    [1, 2, 3].includes(b.coupon) &&
    typeof b.holy === "boolean" &&
    b.speed >= 50 &&
    b.speed <= 200 &&
    b.speed % 5 === 0
  );
}
export function calculate(plan: Plan) {
  const { start, percent, legs } = plan;
  if (
    !Number.isInteger(+start) ||
    +start < 1 ||
    +start >= 200 ||
    percent === "" ||
    !(+percent >= 0 && +percent < 100) ||
    !legs.length ||
    !validBoost(plan.shared)
  )
    throw Error("起始等級須為 1–199，進度須介於 0% 到未滿 100%。");
  const origin =
    cumulative[+start] + Math.floor((next[+start] * +percent) / 100);
  const steps = legs.map((l, i) => {
    const from = i ? +legs[i - 1].end : +start;
    const q = quests.find((x) => x.id === l.id);
    const b = l.boost ?? plan.shared;
    if (!Number.isInteger(+l.end) || +l.end <= from || +l.end > 200)
      throw Error("第 " + (i + 1) + " 段的目標須高於起點，最高為 200 級。");
    if (
      !q ||
      !validDuration(l.time, q.baseExpPerRun) ||
      !validBoost(b) ||
      !["wild", "party", "auto"].includes(l.mode)
    )
      throw Error("第 " + (i + 1) + " 段請確認每場時間與倍率。");
    if (!l.base || !validBase(+l.base) || +l.base <= 0)
      throw Error("第 " + (i + 1) + " 段請輸入大於 0 的野外標準效率。");
    const pq = party(q.baseExpPerRun, +l.time, b.pq);
    const rate = grind(+l.base, b.event, b.coupon, b.holy, b.speed).minute;
    return { from, goal: cumulative[+l.end], rate, pq, q, b };
  });
  type Choice = {
    kind: "party" | "wild";
    needed: number;
    runs: number;
    partyTime: number;
    wildTime: number;
    time: number;
    carry: number;
  };
  type Path = { xp: number; total: number; choices: Choice[] };
  // After grinding, XP is exactly the boundary. After a quest, carry any surplus.
  // Keep only the fastest path to each XP balance.
  function solve(mode: Mode) {
    let paths: Path[] = [{ xp: origin, total: 0, choices: [] }];
    steps.forEach(({ goal, pq, rate }, i) => {
      const result = new Map<number, Path>();
      for (const path of paths) {
        const needed = Math.max(0, goal - path.xp);
        const runs = Math.ceil(needed / pq.run);
        const partyTime = runs * +legs[i].time * 60;
        const wildTime = (needed * 60) / rate;
        const pick = mode === "auto" ? legs[i].mode : mode;
        for (const kind of ["party", "wild"] as const) {
          if (pick !== "auto" && pick !== kind) continue;
          const time = kind === "party" ? partyTime : wildTime;
          const xp = path.xp + (kind === "party" ? runs * pq.run : needed);
          const total = path.total + time;
          if (!Number.isFinite(total) || total > Number.MAX_SAFE_INTEGER)
            throw Error("請檢查時間或效率是否超出計算範圍。");
          if ((result.get(xp)?.total ?? Infinity) > total)
            result.set(xp, {
              xp,
              total,
              choices: [
                ...path.choices,
                {
                  kind,
                  needed,
                  runs,
                  partyTime,
                  wildTime,
                  time,
                  carry: xp - goal,
                },
              ],
            });
        }
      }
      paths = [...result.values()];
    });
    return paths.reduce((a, b) => (a.total <= b.total ? a : b));
  }
  return {
    steps,
    required: steps[steps.length - 1].goal - origin,
    party: solve("party"),
    wild: solve("wild"),
    mixed: solve("auto"),
  };
}

export function compareStep(
  step: ReturnType<typeof calculate>["steps"][number],
  minutes: number,
) {
  return quests.map((q) => {
    const selected = q.id === step.q.id;
    const time = selected ? minutes : q.durationMinutes;
    const rates = party(q.baseExpPerRun, time, step.b.pq);
    return {
      ...q,
      ...rates,
      selected,
      time,
      relative: ratio(step.rate, rates.minute),
    };
  });
}
