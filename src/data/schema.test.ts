import { expect, test } from "vitest";
import quests from "./party-quests.json";
import presets from "./grinding-presets.json";

const range = { min: expect.any(Number), max: expect.any(Number) };
const evidence = {
  id: expect.any(String),
  name: expect.any(String),
  evidenceStatus: expect.stringMatching(/^(measured|derived|estimated)$/),
};

test.each(quests)("quest schema $id", (quest) => {
  expect(quest).toMatchObject({ ...evidence, recommendedLevelRange: range });
  expect(quest.durationMinutes).toBeGreaterThan(0);
  expect(quest.baseExpPerRun).toBeGreaterThan(0);
});

test.each(presets)("preset schema $id", (preset) => {
  expect(preset).toMatchObject({
    ...evidence,
    className: expect.any(String),
    mapName: expect.any(String),
    levelRange: range,
    baselineHolySymbolBonus: 0.25,
  });
  expect(preset.standardExpPerMinute).toBeGreaterThanOrEqual(0);
});
