export const partyEvents = [1, 1.5, 2, 3, 4];
export const wildEvents = [1, 1.3, 1.5, 2, 3, 4];
export function validDuration(value: string, exp: number) {
  const minutes = Number(value);
  return (
    /^(\d+|\d*\.\d+)(e[+-]?\d+)?$/i.test(value) &&
    Number.isFinite(minutes) &&
    minutes > 0 &&
    Number.isFinite(((exp * Math.max(...partyEvents)) / minutes) * 60)
  );
}
export const validBase = (b: number) =>
  Number.isFinite(b) && b >= 0 && b <= Number.MAX_VALUE / 1000;
export function party(exp: number, time: number, event: number) {
  if (
    !validBase(exp) ||
    !Number.isFinite(time) ||
    time <= 0 ||
    !partyEvents.includes(event)
  )
    throw RangeError("任務參數錯誤");
  const run = exp * event,
    minute = run / time;
  if (!Number.isFinite(minute * 60)) throw RangeError("任務時間過短");
  return { run, minute, hour: minute * 60 };
}
function multiplier(event: number, coupon: number, holy: boolean) {
  if (!wildEvents.includes(event) || ![1, 2, 3].includes(coupon))
    throw RangeError("經驗倍率錯誤");
  return event + (coupon - 1) + (holy ? 0.25 : 0);
}

export function inferStandard(
  exp: number,
  minutes: number,
  event: number,
  coupon: number,
  holy: boolean,
) {
  if (!validBase(exp) || !Number.isFinite(minutes) || minutes <= 0) return null;
  const standard = (exp / minutes / multiplier(event, coupon, holy)) * 1.25;
  return validBase(standard) ? standard : null;
}

export function grind(
  base: number,
  event: number,
  coupon: number,
  holy: boolean,
  speed: number,
) {
  if (!validBase(base) || !(speed >= 50 && speed <= 200 && speed % 5 === 0))
    throw RangeError("野外參數錯誤");
  const total = multiplier(event, coupon, holy);
  const minute = (base / 1.25) * total * (speed / 100);
  return {
    total,
    relative: total / 1.25,
    minute,
    half: minute * 30,
    hour: minute * 60,
  };
}
export function ratio(wild: number, pq: number) {
  if (!Number.isFinite(wild) || wild < 0 || !Number.isFinite(pq) || pq <= 0)
    throw RangeError("效率錯誤");
  return (wild / pq) * 100;
}
