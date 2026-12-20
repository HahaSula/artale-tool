import { expect, test } from "vitest";
import data from "./level-exp.json";

test("both EXP tables cover all 200 levels and reconcile at every step", () => {
  const next: Record<number, number> = data.expToNext;
  const cumulative: Record<number, number> = data.cumulativeExp;
  expect([data.minLevel, data.maxLevel]).toEqual([1, 200]);
  expect(Object.keys(next)).toHaveLength(200);
  expect(Object.keys(cumulative)).toHaveLength(200);
  let total = 0;
  for (let i = 1; i <= 200; i++) {
    expect(Number.isSafeInteger(next[i])).toBe(true);
    expect(next[i]).toBeGreaterThan(0);
    expect(cumulative[i]).toBe(total);
    total += next[i];
  }
  expect(cumulative[100]).toBe(180455178);
  expect(cumulative[200]).toBe(38703323816);
  expect(next[200]).toBe(2121276324);
});
