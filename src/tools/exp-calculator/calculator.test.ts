import { test, expect } from "vitest";
import { party, grind, ratio } from "./calculator";
import quests from "../../data/party-quests.json";
test.each([40000, 54054.054, 70000])("party %s", (expected) => {
  const q = quests[[40000, 54054.054, 70000].indexOf(expected) + 2];
  const result = party(q.baseExpPerRun, q.durationMinutes, 4);
  expect(result.minute).toBeCloseTo(expected, 3);
  expect(result.hour).toBe(result.minute * 60);
});
test.each([
  [30900, 1, 1, 1, 100, 30900],
  [30900, 2, 3, 1, 100, 105060],
  [30900, 1.5, 2, 1, 100, 67980],
  [30900, 1, 1, 0, 100, 24720],
  [30900, 2, 3, 1, 150, 157590],
  [25805, 1, 1, 1, 100, 25805],
])("grind %s %s %s %s %s", (b, w, c, h, s, e) => {
  const r = grind(b, w, c, !!h, s);
  expect(r.minute).toBeCloseTo(e);
  expect(r.half).toBeCloseTo(e * 30);
  expect(r.hour).toBeCloseTo(e * 60);
});
test("ratio", () => expect(ratio(67980, 70000)).toBeCloseTo(97.1142857, 6));
test.each([-1, NaN, Infinity])("reject %s", (n) => {
  expect(() => grind(n, 1, 1, true, 100)).toThrow();
  expect(() => party(1, n, 1)).toThrow();
});
test("zero duration", () => expect(() => party(1, 0, 1)).toThrow());
const rates = (p: number, w: number) => [
  party(50000, 5, p),
  grind(30900, w, 1, true, 100),
];
test("independent wild", () => expect(rates(4, 1)[1]).toEqual(rates(1, 1)[1]));
test("independent party", () => expect(rates(1, 4)[0]).toEqual(rates(1, 1)[0]));
