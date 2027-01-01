import { test, expect } from "@playwright/test";
test("compare and restore", async ({ page }, info) => {
  await page.goto("./");
  await page.getByRole("link", { name: /經驗效率/ }).click();
  const pick = (name: string, value: string) =>
    page.getByRole("group", { name }).getByText(value, { exact: true }).click();
  await expect(page.locator("aside option:checked")).toContainText(
    "刺客 · 三轉前",
  );
  await pick("組隊任務倍率", "4×");
  await page.getByLabel("效率預設").selectOption("thief-post-third");
  await pick("野外活動倍率", "1.5×");
  await pick("經驗券", "2 倍券");
  for (let i = 0; i < 2; i++) {
    await expect(page.locator("aside option:checked")).toContainText(
      "暗殺者 · 三轉後",
    );
    await expect(page.locator(".metrics")).toContainText("67,980");
    await expect(page.locator(".romeo")).toContainText("70,000");
    await expect(page.getByLabel("效率預設")).toHaveValue("thief-post-third");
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
  const base = page.getByLabel(/標準 EXP\/min/);
  await base.fill("-1");
  await expect(page.getByRole("alert")).toBeVisible();
  await base.fill("10000");
  await expect(page.getByLabel("效率預設")).toHaveValue("custom");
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
  await page.locator("aside").screenshot({
    path: "docs/screenshots/observation-" + info.project.name + ".png",
  });
  await page.getByText("套用標準值", { exact: true }).click();
  await expect(page.locator(".metrics")).toContainText("30,900");
  await page.reload();
  await expect(page.getByLabel("效率預設")).toHaveValue("custom");
  await expect(page.getByLabel(/標準 EXP\/min/)).toHaveValue("30900");
  await page.getByRole("switch").click();
  await expect(page.locator(".metrics")).toContainText("24,720");
});

test("estimate whole runs with progress and custom time", async ({ page }) => {
  await page.goto("./#/tools/exp-calculator");
  const card = page.getByRole("region", { name: "升級時間" });
  await page
    .getByRole("group", { name: "組隊任務倍率" })
    .getByText("4×")
    .click();
  await expect(card).toContainText("33 場");
  await expect(card).toContainText("1 小時 22 分 30 秒");
  await card.getByLabel("目標等級").fill("51");
  await expect(card.getByRole("alert")).toBeVisible();
  await card.getByLabel("目標等級").fill("52");
  await card.getByLabel("本級進度").fill("50");
  await page.getByRole("checkbox", { name: "自訂時間" }).check();
  await page.getByLabel("女神 每場分鐘數").fill("3");
  await page.reload();
  await expect(card).toContainText("4 場");
  await expect(card).toContainText("12 分");
  await card.getByLabel("練等方式").selectOption("loot");
  await expect(card.getByLabel("目前等級")).toHaveValue("55");
  await expect(card.getByLabel("目標等級")).toHaveValue("71");
});

test("full shared level range stops at 200", async ({ page }) => {
  await page.goto("./#/tools/exp-calculator");
  const card = page.getByRole("region", { name: "升級時間" });
  await card.getByLabel("目前等級").fill("1");
  await card.getByLabel("目標等級").fill("200");
  await expect(card).toContainText("38,703,323,816 EXP");
  await card.getByLabel("目標等級").fill("201");
  await expect(card.getByRole("alert")).toBeVisible();
});

test("wild time preserves level goal and follows live rates", async ({
  page,
}, info) => {
  await page.goto("./#/tools/exp-calculator");
  const card = page.getByRole("region", { name: "升級時間" });
  const method = card.getByLabel("練等方式");
  await method.selectOption("wild");
  await expect(card).toContainText("2 小時 5 分 56 秒");
  await expect(card).not.toContainText("場");
  await card.getByLabel("目標等級").fill("52");
  await card.getByLabel("本級進度").fill("50");
  await page.getByLabel(/標準 EXP\/min/).fill("60000");
  await page.reload();
  await expect(method).toHaveValue("wild");
  await expect(card).toContainText("6 分 15 秒");
  await card.screenshot({
    path: "test-results/wild-" + info.project.name + ".png",
  });
  await page.getByRole("slider").press("End");
  await expect(card).toContainText("3 分 8 秒");
  await page.getByLabel(/標準 EXP\/min/).fill("0");
  await expect(card.getByRole("alert")).toBeVisible();
  await method.selectOption("goddess");
  await expect(card).toContainText("374,304 EXP");
  await expect(card).toContainText("16 場");
});

test("open route planner, compare live EXP and return home", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("link", { name: /練等路線規劃器/ }).click();
  await expect(
    page.getByRole("heading", { name: "練等路線規劃器" }),
  ).toBeVisible();
  await page.locator(".compareToggle").click();
  await expect(page.locator(".reference .bar")).toHaveCount(6);
  await page.getByLabel("每場分鐘").fill("4");
  await expect(page.locator(".bar.goddess")).toContainText("24,700");
  await page.locator(".compareToggle").click();
  await page.reload();
  await expect(page.getByLabel("每場分鐘")).toHaveValue("4");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("link", { name: "回到工具箱首頁" }).click();
  await expect(
    page.getByRole("link", { name: /經驗效率計算器/ }),
  ).toBeVisible();
});

test("1.3x wild event and assisted flame preset across tools", async ({
  page,
}) => {
  await page.goto("./#/tools/exp-calculator");
  const id = "flame-canyon2-assisted";
  await page.getByLabel("效率預設").selectOption(id);
  await expect(page.locator("aside")).toContainText("有人幫拆魚屋");
  await expect(
    page.getByRole("group", { name: "組隊任務倍率" }).getByText("1.3×"),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "1.3×", exact: true }).click();
  await page.reload();
  await expect(page.locator(".metrics")).toContainText("113,663");
  await expect(page.locator(".bonus")).toContainText("1.55×");
  await page.getByText("從實測反推標準效率").click();
  await page.getByLabel("實測活動").selectOption("1.3");
  await page.goto("./route.html");
  await page.locator(".pick").last().click();
  const editor = page.locator("aside");
  await editor.getByLabel("效率預設").selectOption(id);
  await editor.getByLabel("本段獨立加成").check();
  await editor.getByLabel("野外活動").selectOption("1.3");
  await expect(editor).toContainText("113,663 EXP/min");
  await page.reload();
  await page.locator(".pick").last().click();
  await expect(editor).toContainText("有人幫拆魚屋");
  await expect(editor).toContainText("113,663 EXP/min");
});

test("Lv82 blue wyvern preset in both tools", async ({ page }) => {
  const id = "flame-blue-wyvern-82";
  await page.goto("./#/tools/exp-calculator");
  await page.getByLabel("效率預設").selectOption(id);
  await page.getByRole("button", { name: "1.3×", exact: true }).click();
  await expect(page.locator(".metrics")).toContainText("127,102");
  await expect(page.locator("aside option:checked")).toContainText("實測反推");
  await expect(page.locator("aside")).not.toContainText("拆魚屋");
  await page.goto("./route.html");
  const editor = page.locator("aside");
  await editor.getByLabel("效率預設").selectOption(id);
  await editor.getByLabel("本段獨立加成").check();
  await editor.getByLabel("野外活動").selectOption("1.3");
  await expect(editor).toContainText("127,102 EXP/min");
  await expect(editor).toContainText("野外 1.3×、半效祈禱 +25%、無券");
});
