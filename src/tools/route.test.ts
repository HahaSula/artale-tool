import { test, expect } from "vitest";
import { compareStep, calculate, leg, sample } from "./route";
test("carry excess EXP into next segment and honour manual choices", () => {
  const a = leg(55, "goddess"),
    b = leg(56, "normal");
  a.mode = "party";
  b.mode = "wild";
  const r = calculate({ ...sample, legs: [a, b] });
  expect(r.mixed.choices[0]).toMatchObject({
    runs: 33,
    time: 4950,
    carry: 10714,
  });
  expect(r.mixed.choices[1].needed).toBe(926689 - 10714);
  expect(r.wild.total).toBeCloseTo(((3249686 + 926689) * 60) / 46449);
  expect(r.mixed.total).toBeCloseTo(4950 + ((926689 - 10714) * 60) / 46449);
});
test("independent boosts and optimal path", () => {
  const plan = structuredClone(sample);
  plan.legs[1].boost = { ...sample.shared, event: 1.5, coupon: 2 };
  plan.legs[1].base = "30900";
  const r = calculate(plan);
  expect(r.steps[1].rate).toBeCloseTo(67980);
  expect(r.steps[0].rate).toBe(46449);
  const totals = Array.from(
    { length: 32 },
    (_, mask) =>
      calculate({
        ...plan,
        legs: plan.legs.map((l, i) => ({
          ...l,
          mode: mask & (1 << i) ? "wild" : "party",
        })),
      }).mixed.total,
  );
  expect(r.mixed.total).toBe(Math.min(...totals));
});
test("progress, overlevel and invalid inputs", () => {
  expect(
    calculate({ ...sample, percent: "50", legs: [leg(52, "goddess")] })
      .required,
  ).toBe(374304);
  expect(
    calculate({ ...sample, start: "1", legs: [leg(2, "101"), leg(3, "101")] })
      .party.choices[1].runs,
  ).toBe(0);
  for (const patch of [
    { base: "0" },
    { time: "" },
    { end: "51" },
    { end: "201" },
  ])
    expect(() =>
      calculate({ ...sample, legs: [{ ...leg(55, "goddess"), ...patch }] }),
    ).toThrow();
});

test("compare all quests against this segment, applying only its own time override", () => {
  const l = leg(55, "goddess");
  l.time = "3";
  l.boost = { ...sample.shared, pq: 2, event: 1 };
  const step = calculate({ ...sample, legs: [l] }).steps[0];
  const rows = compareStep(step, 3);
  expect(rows).toHaveLength(5);
  expect(rows.find((r) => r.selected)?.minute).toBeCloseTo(49400 / 3);
  expect(rows.find((r) => r.id === "normal")).toMatchObject({
    time: 5,
    minute: 20000,
    hour: 1200000,
  });
  expect(rows.find((r) => r.id === "normal")?.relative).toBeCloseTo(129.025, 8);
});
