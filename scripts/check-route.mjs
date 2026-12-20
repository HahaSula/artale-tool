import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
mkdirSync(".local", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1366, 390, 320]) {
    const p = await browser.newPage({
      viewport: { width, height: 960 },
      offline: true,
    });
    p.setDefaultTimeout(2500);
    await p.goto(pathToFileURL("Artale-Route.html").href);
    const editor = p.locator("aside");
    await editor.waitFor();
    await p.screenshot({
      path: ".local/route" + width + ".png",
      fullPage: true,
    });
    await expect(p.locator(".pick")).toHaveCount(5);
    const base = editor.getByLabel(/標準 EXP/);
    await editor.locator(".compareToggle").click();
    await expect(p.locator(".reference .bar")).toHaveCount(6);
    await expect(p.locator(".bar.goddess")).toContainText("39,520");
    await expect(p.locator(".bar.wild")).toContainText("46,449");
    await expect(p.locator("tr.chosen")).toContainText("117.5%");
    await p.screenshot({
      path: ".local/compare" + width + ".png",
      fullPage: true,
    });
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await p.getByLabel("比對區段").selectOption("3");
    await expect(p.locator(".bar.wild")).toContainText("55,620");
    await editor.locator(".compareToggle").click();
    await expect(base).toHaveValue("30900");
    await p.locator(".pick").first().click();
    await base.fill("12345");
    await editor.getByLabel("每場分鐘").fill("4");
    await editor.locator(".compareToggle").click();
    await editor.getByLabel("每場分鐘").fill("5");
    await expect(p.locator(".bar.goddess")).toContainText("19,760");
    await editor.getByLabel("每場分鐘").fill("4");
    await expect(p.locator(".bar.goddess")).toContainText("24,700");
    await expect(p.locator(".bar.wild")).toContainText("22,221");
    await editor.locator(".compareToggle").click();
    await expect(base).toHaveValue("12345");
    await p.locator(".pick").nth(1).click();
    await expect(base).toHaveValue("25805");
    await p.getByText("複製上段野外設定").click();
    await expect(base).toHaveValue("12345");
    await editor.getByLabel("野外活動").selectOption("3");
    await editor.getByRole("button", { name: "野外", exact: true }).click();
    await p.getByText("＋ 新增區段").click();
    await expect(p.locator(".pick")).toHaveCount(6);
    await editor.getByLabel("目標等級").fill("75");
    await expect(p.getByRole("alert")).toBeVisible();
    await editor.getByLabel("目標等級").fill("83");
    await editor.getByText("從實測反推").click();
    await editor.getByLabel("獲得 EXP").fill("8000");
    await editor.getByText("套用標準值", { exact: true }).click();
    await expect(base).toHaveValue("10000");
    await p.reload();
    await expect(p.locator(".pick")).toHaveCount(6);
    await expect(base).toHaveValue("12345");
    await p.locator(".pick").last().click();
    await expect(base).toHaveValue("10000");
    await editor.getByText("移除區段").click();
    await expect(p.locator(".pick")).toHaveCount(5);
    console.log(
      width,
      await p.evaluate(() => document.documentElement.scrollWidth),
      await p.locator("aside").boundingBox(),
    );
    await p.close();
  }
} finally {
  await browser.close();
}
