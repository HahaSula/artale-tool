import presets from "../../data/grinding-presets.json";
import { test, expect } from "vitest";
import {
  party,
  grind,
  ratio,
  validDuration,
  inferStandard,
} from "./calculator";
test("normalize observed EXP without stacking bonuses twice", () => {
  expect(inferStandard(679800, 10, 1.5, 2, true)).toBeCloseTo(30900);
  expect(inferStandard(24720, 1, 1, 1, false)).toBeCloseTo(30900);
  expect(inferStandard(30900, 1, 1, 1, true)).toBeCloseTo(30900);
  const base = inferStandard(868890, 598 / 60, 2, 3, true);
  expect(grind(base!, 2, 3, true, 100).minute).toBeCloseTo(
    (868890 * 60) / 598,
    8,
  );
});
test("reject invalid observations", () => {
  expect(inferStandard(100, 0, 1, 1, false)).toBeNull();
  expect(inferStandard(-1, 1, 1, 1, false)).toBeNull();
  expect(inferStandard(Infinity, 1, 1, 1, false)).toBeNull();
});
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
test.each(["", "0", "-1", "NaN", "Infinity", "1e-310"])(
  "invalid duration %s",
  (value) => {
    expect(validDuration(value, 50000)).toBe(false);
  },
);
test("fractional custom duration", () => {
  expect(validDuration("2.5", 50000)).toBe(true);
  expect(party(50000, 2.5, 1).minute).toBe(20000);
});

test("1.3x is a wild event only and stacks additively", () => {
  expect(grind(10000, 1.3, 1, true, 100).minute).toBeCloseTo(12400);
  expect(grind(10000, 1.3, 2, true, 100).minute).toBeCloseTo(20400);
  expect(inferStandard(12400, 1, 1.3, 1, true)).toBeCloseTo(10000);
  expect(() => party(24700, 2.5, 1.3)).toThrow();
});

test("Lv78 assisted flame observation round-trips with the 1.3 event", () => {
  const p = presets.find((x) => x.id === "flame-canyon2-assisted")!;
  const o = p.observation!;
  expect(o).toMatchObject({
    durationSeconds: 124,
    exp: 234904,
    event: 1.3,
    coupon: 1,
    holySymbolBonus: 0.25,
  });
  expect(
    inferStandard(o.exp, o.durationSeconds / 60, o.event, o.coupon, true),
  ).toBeCloseTo(p.standardExpPerMinute, 8);
  expect(
    (grind(p.standardExpPerMinute, 1.3, 1, true, 100).minute * 124) / 60,
  ).toBeCloseTo(234904, 7);
});

test("Lv82 blue wyvern observation stays separate from the assisted canyon run", () => {
  const p = presets.find((x) => x.id === "flame-blue-wyvern-82")!;
  expect(p.mapName).toBe("藍翼龍巢穴");
  expect(p.observation).toMatchObject({
    durationSeconds: 511,
    exp: 1082483,
    event: 1.3,
    coupon: 1,
    holySymbolBonus: 0.25,
  });
  expect(p.evidenceStatus).toBe("derived");
  expect(p.standardExpPerMinute).toBeCloseTo(102501.388801212, 7);
  expect(
    (grind(p.standardExpPerMinute, 1.3, 1, true, 100).minute * 511) / 60,
  ).toBeCloseTo(1082483, 6);
});
