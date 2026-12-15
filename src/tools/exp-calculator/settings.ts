import presets from "../../data/grinding-presets.json";
import { events, validBase } from "./calculator";
export const key = "artale.exp.v1";
export const defaults = {
  party: 1,
  event: 1,
  coupon: 1,
  holy: true,
  speed: 100,
  preset: presets[0].id,
  base: String(presets[0].standardExpPerMinute),
  job: presets[0].className,
  map: "CD",
};
export type Settings = typeof defaults;
export function restore(): Settings {
  try {
    const s = JSON.parse(localStorage.getItem(key) ?? "null");
    const p = presets.find((x) => x.id === s.preset);
    if (
      events.includes(s.party) &&
      events.includes(s.event) &&
      [1, 2, 3].includes(s.coupon) &&
      typeof s.holy === "boolean" &&
      Number.isInteger(s.speed) &&
      s.speed >= 50 &&
      s.speed <= 200 &&
      s.speed % 5 === 0 &&
      typeof s.job === "string" &&
      typeof s.map === "string" &&
      typeof s.base === "string" &&
      /^(\d+|\d*\.\d+)(e[+-]?\d+)?$/i.test(s.base) &&
      validBase(+s.base) &&
      (s.preset === "custom" || (p && p.standardExpPerMinute === +s.base))
    )
      return p ? { ...s, job: p.className } : s;
  } catch {
    /* unavailable or malformed */
  }
  return defaults;
}

