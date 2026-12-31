import presets from "../../data/grinding-presets.json";
import quests from "../../data/party-quests.json";
import {
  partyEvents,
  wildEvents,
  validBase,
  validDuration,
} from "./calculator";
export const key = "artale.exp.v1";
export function goalFor(id: string) {
  const q = quests.find((q) => q.id === id) ?? quests[0];
  return {
    id: q.id,
    start: String(q.recommendedLevelRange.min),
    target: String(q.recommendedLevelRange.max),
    percent: "0",
  };
}
export const defaults = {
  goal: goalFor("goddess"),
  party: 1,
  durations: null as Record<string, string> | null,
  event: 1,
  coupon: 1,
  holy: true,
  speed: 100,
  preset: presets[0].id,
  base: String(presets[0].standardExpPerMinute),
};
export type Settings = typeof defaults;
export function restore(): Settings {
  try {
    const s = JSON.parse(localStorage.getItem(key) ?? "null");
    const p = presets.find((x) => x.id === s.preset);
    if (
      partyEvents.includes(s.party) &&
      wildEvents.includes(s.event) &&
      [1, 2, 3].includes(s.coupon) &&
      typeof s.holy === "boolean" &&
      Number.isInteger(s.speed) &&
      s.speed >= 50 &&
      s.speed <= 200 &&
      s.speed % 5 === 0 &&
      typeof s.base === "string" &&
      /^(\d+|\d*\.\d+)(e[+-]?\d+)?$/i.test(s.base) &&
      validBase(+s.base) &&
      (s.preset === "custom" || (p && p.standardExpPerMinute === +s.base))
    ) {
      const durations = quests.every(
        (q) =>
          typeof s.durations?.[q.id] === "string" &&
          validDuration(s.durations[q.id], q.baseExpPerRun),
      )
        ? s.durations
        : null;
      return {
        goal:
          (s.goal?.id === "wild" || quests.some((q) => q.id === s.goal?.id)) &&
          [s.goal.start, s.goal.target, s.goal.percent].every(
            (v) => typeof v === "string" && /^\d+(\.\d+)?$/.test(v),
          )
            ? s.goal
            : defaults.goal,
        party: s.party,
        durations,
        event: s.event,
        coupon: s.coupon,
        holy: s.holy,
        speed: s.speed,
        preset: s.preset,
        base: s.base,
      };
    }
  } catch {
    /* unavailable or malformed */
  }
  return defaults;
}
