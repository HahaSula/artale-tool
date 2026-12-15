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
    await expect(page.locator("option:checked")).toContainText(
      "暗殺者 · 三轉後",
    );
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
  await expect(page.getByLabel("職業")).toHaveCount(0);
  await expect(page.getByLabel("地圖")).toHaveCount(0);
  await page.getByRole("switch").click();
  await expect(page.locator(".metrics")).toContainText("8,000");
  await page.getByRole("slider").press("End");
  await page.reload();
  await expect(page.locator(".metrics")).toContainText("16,000");
  await expect(base).toHaveValue("10000");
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

test("custom quest minutes update only the selected quest", async ({
  page,
}) => {
  await page.goto("./#/tools/exp-calculator");
  const toggle = page.getByRole("checkbox", { name: "自訂時間" });
  const row = page.getByRole("row").filter({ hasText: "金勾（一般）" });
  const time = row.getByRole("spinbutton");
  await expect(toggle).not.toBeChecked();
  await expect(row.locator("td").nth(1)).toHaveText("5");
  await toggle.check();
  await expect(time).toHaveValue("5");
  await expect(page.getByLabel("金勾（掉寶） 每場分鐘數")).toHaveValue("3.7");
  await time.fill("0");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator(".normal")).toContainText("—");
  await time.fill("2.5");
  await page.reload();
  await expect(time).toHaveValue("2.5");
  await expect(page.locator(".normal")).toContainText("20,000");
  await expect(row).toContainText("1,200,000");
  await expect(row).toContainText("129.0%");
  await expect(page.locator(".loot")).toContainText("13,514");
  await expect(page.locator(".wild")).toContainText("25,805");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await toggle.uncheck();
  await expect(page.locator(".normal")).toContainText("10,000");
  await toggle.check();
  await expect(time).toHaveValue("5");
  await page.getByText(/還原預設/).click();
  await expect(toggle).not.toBeChecked();
});

test("apply observed bonuses independently of simulation", async ({
  page,
}, info) => {
  await page.goto("./#/tools/exp-calculator");
  await page.getByText("從實測反推標準效率").click();
  await page.getByLabel("獲得 EXP").fill("679800");
  await page.getByLabel("實測分鐘").fill("0");
  await expect(page.getByText("套用標準值", { exact: true })).toBeDisabled();
  await page.getByLabel("實測分鐘").fill("10");
  await page.getByLabel("實測活動").selectOption("1.5");
  await page.getByLabel("實測經驗券").selectOption("2");
  await page.getByLabel("實測時有祈禱").click();
  await expect(page.getByLabel("實測紀錄")).toContainText("30,900 EXP/min");
  await expect(page.locator(".metrics")).toContainText("25,805");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page
    .locator("aside")
    .screenshot({
      path: "docs/screenshots/observation-" + info.project.name + ".png",
    });
  await page.getByText("套用標準值", { exact: true }).click();
  await expect(page.locator(".metrics")).toContainText("30,900");
  await page.reload();
  await expect(page.locator("select")).toHaveValue("custom");
  await expect(page.getByRole("spinbutton")).toHaveValue("30900");
  await page.getByRole("switch").click();
  await expect(page.locator(".metrics")).toContainText("24,720");
});
