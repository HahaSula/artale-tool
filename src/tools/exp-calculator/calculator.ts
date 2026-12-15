export const events = [1, 1.5, 2, 3, 4];
export const validBase = (b: number) =>
  Number.isFinite(b) && b >= 0 && b <= Number.MAX_VALUE / 1000;
export function party(exp: number, time: number, event: number) {
  if (
    !validBase(exp) ||
    !Number.isFinite(time) ||
    time <= 0 ||
    !events.includes(event)
  )
    throw RangeError("任務參數錯誤");
  const run = exp * event,
    minute = run / time;
  if (!Number.isFinite(minute * 60)) throw RangeError("任務時間過短");
  return { run, minute, hour: minute * 60 };
}
export function grind(
  base: number,
  event: number,
  coupon: number,
  holy: boolean,
  speed: number,
) {
  if (
    !validBase(base) ||
    !events.includes(event) ||
    ![1, 2, 3].includes(coupon) ||
    !(speed >= 50 && speed <= 200 && speed % 5 === 0)
  )
    throw RangeError("野外參數錯誤");
  const total = event + coupon - 1 + (holy ? 0.25 : 0);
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

