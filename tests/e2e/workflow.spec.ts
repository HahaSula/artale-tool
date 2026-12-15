import { test, expect } from "@playwright/test";
test("compare and restore", async ({ page }, info) => {
  await page.goto("./");
  await page.getByRole("link", { name: /經驗效率/ }).click();
  const pick = (name: string, value: string) =>
    page.getByRole("group", { name }).getByText(value, { exact: true }).click();
  await expect(page.locator("option:checked")).toContainText("刺客 · 三轉前");
  await pick("組隊任務倍率", "4×");
  await page.locator("select").selectOption("thief-post-third");
  await pick("野外活動倍率", "1.5×");
  await pick("經驗券", "2 倍券");
  for (let i = 0; i < 2; i++) {
    await expect(page.locator("option:checked")).toContainText("暗殺者 · 三轉後");
    await expect(page.locator(".metrics")).toContainText("67,980");
    await expect(page.locator(".romeo")).toContainText("70,000");
    await expect(page.locator("select")).toHaveValue("thief-post-third");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (!i) await page.reload();
  }
  await page.screenshot({
    path: "docs/screenshots/" + info.project.name + ".png",
    fullPage: true,
  });
});
test("custom, validation, resets and storage failure", async ({ page }) => {
  await page.goto("./#/tools/exp-calculator");
  const base = page.getByRole("spinbutton");
  await base.fill("-1");
  await expect(page.getByRole("alert")).toBeVisible();
  await base.fill("10000");
  await expect(page.locator("select")).toHaveValue("custom");
  await expect(page.getByLabel("職業")).toHaveValue("刺客");
  await page.getByLabel("職業").fill("法師");
  await page.getByRole("switch").click();
  await expect(page.locator(".metrics")).toContainText("8,000");
  await page.getByRole("slider").press("End");
  await page.reload();
  await expect(page.locator(".metrics")).toContainText("16,000");
  await expect(page.getByLabel("職業")).toHaveValue("法師");
  await page.getByText(/套用歷史/).click();
  await expect(page.locator(".metrics")).toContainText("46,449");
  await page.getByText(/還原預設/).click();
  await expect(base).toHaveValue("25805");
  for (const bad of ["{", '{"version":0}']) {
    await page.evaluate((v) => localStorage.setItem("artale.exp.v1", v), bad);
    await page.reload();
    await expect(page.locator(".metrics")).toContainText("25,805");
  }
});
