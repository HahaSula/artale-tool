import data from "../../data/level-exp.json";
const exp: Record<number, number> = data.expToNext;
export const firstLevel = data.minLevel;
export const lastLevel = data.maxLevel;

function remainingExp(start: number, target: number, percent: number) {
  if (
    !Number.isInteger(start) ||
    !Number.isInteger(target) ||
    start < firstLevel ||
    target > lastLevel ||
    target <= start ||
    !Number.isFinite(percent) ||
    percent < 0 ||
    percent >= 100
  )
    return null;
  let required = exp[start] - Math.floor((exp[start] * percent) / 100);
  for (let level = start + 1; level < target; level++) required += exp[level];
  return required;
}
export function estimateGrinding(
  start: number,
  target: number,
  percent: number,
  rate: number,
) {
  const required = remainingExp(start, target, percent);
  if (required === null || !Number.isFinite(rate) || rate <= 0) return null;
  const seconds = Math.ceil((required * 60) / rate);
  return Number.isSafeInteger(seconds)
    ? { required, seconds, runs: null }
    : null;
}
export function estimateLevel(
  start: number,
  target: number,
  percent: number,
  run: number,
  minutes: number,
) {
  const required = remainingExp(start, target, percent);
  if (
    required === null ||
    !Number.isFinite(run) ||
    run <= 0 ||
    !Number.isFinite(minutes) ||
    minutes <= 0
  )
    return null;
  const runs = Math.ceil(required / run);
  const seconds = Math.ceil(runs * minutes * 60);
  if (!Number.isSafeInteger(seconds)) return null;
  return { required, runs, seconds };
}
export function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600),
    m = Math.floor((seconds % 3600) / 60),
    s = seconds % 60;
  return [h && h + " 小時", m && m + " 分", s && s + " 秒"]
    .filter(Boolean)
    .join(" ");
}
