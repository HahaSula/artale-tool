import { test, expect } from "vitest";
import { estimateGrinding, estimateLevel, formatTime } from "./level";
import data from "../../data/level-exp.json";
test("51 to 55 at 4x with carryover", () => {
  expect(estimateLevel(51, 55, 0, 98800, 2.5)).toEqual({
    required: 3249686,
    runs: 33,
    seconds: 4950,
  });
  expect(formatTime(4950)).toBe("1 小時 22 分 30 秒");
  expect(estimateLevel(51, 52, 50, 98800, 3)).toEqual({
    required: 374304,
    runs: 4,
    seconds: 720,
  });
  expect(estimateLevel(51, 52, 0, 748608, 3.7)?.seconds).toBe(222);
});
test("complete route and bounds", () => {
  expect(
    Object.keys(data.expToNext).filter((n) => +n >= 35 && +n < 77),
  ).toHaveLength(42);
  expect(estimateLevel(1, 200, 0, 10000, 1)?.required).toBe(38703323816);
  expect(estimateLevel(199, 200, 0, 10000, 1)?.required).toBe(2011069705);
  expect(estimateLevel(35, 77, 0, 10000, 1)?.required).toBe(47419157);
  for (const [a, b, p] of [
    [0, 51, 0],
    [51, 51, 0],
    [51, 201, 0],
    [51, 55, 100],
    [51, 55, -1],
    [51.1, 55, 0],
  ])
    expect(estimateLevel(a, b, p, 1, 1)).toBeNull();
  expect(estimateLevel(51, 55, 0, 1, 0)).toBeNull();
});

test("grinding uses continuous EXP without whole-run rounding", () => {
  expect(estimateGrinding(51, 55, 0, 25805)?.seconds).toBe(7556);
  expect(estimateGrinding(51, 52, 50, 60000)).toEqual({
    required: 374304,
    seconds: 375,
    runs: null,
  });
  expect(estimateGrinding(51, 52, 50, 0)).toBeNull();
  expect(estimateGrinding(51, 51, 0, 100)).toBeNull();
});
