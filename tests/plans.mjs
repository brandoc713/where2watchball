import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ timezoneId: "America/Chicago" });
  page.setDefaultTimeout(8000);
  await page.clock.setFixedTime(new Date("2026-12-12T20:00:00Z"));
  await page.goto(process.env.BASE_URL || "http://localhost:3000");
  const button = (name) => page.getByRole("button", { name, exact: true });
  await button("Plans").click();
  assert.equal(await page.locator(".planRow").count(), 7);
  await button("NBA League Pass").click();
  for (const width of [1440, 1024, 820, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const name of ["Dark mode", "Light mode"]) {
      await page.mouse.move(0, 0);
      await page.getByLabel(name).click();
      await page.screenshot({
        path: "/tmp/plans" + width + name[0] + ".png",
        animations: "disabled",
      });
      assert(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll(".planRow")].every(
              (el) => el.scrollWidth <= el.clientWidth + 1,
            ),
        ),
      );
    }
  }
  await button("View schedule").click();
  await page.getByText(/6 of 8 matched/).waitFor();
  await page.getByRole("button", { name: /My subscriptions/ }).click();
  await button("Compare plans").click();
  await button("NFL").click();
  assert.equal(await page.locator(".planRow").count(), 10);
  assert.equal(await page.locator(".planRow [aria-pressed=true]").count(), 0);
  await button("NFL+").click();
  await page.reload();
  await button("Plans").click();
  assert.equal(await button("NFL+").getAttribute("aria-pressed"), "true");
  await button("NBA").click();
  assert.equal(
    await button("NBA League Pass").getAttribute("aria-pressed"),
    "true",
  );
  await button("Clear all").click();
  await button("Schedule").click();
  await page.waitForSelector("article");
  console.log("Plans passed");
} finally {
  await browser.close();
}
