import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ timezoneId: "America/Chicago" });
  page.setDefaultTimeout(9000);
  await page.clock.setFixedTime(new Date("2026-12-12T20:00:00Z"));
  await page.goto(process.env.BASE_URL || "http://localhost:3000");
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.waitForSelector("article");
  assert.equal(await button("Day").getAttribute("aria-pressed"), "true");
  await button("Week").click();
  await page.waitForSelector(".lane article");
  assert.equal(await page.locator(".lane").count(), 7);
  const card = page.locator(".lane article").first();
  await card.locator(".watch").click();
  await card.locator(".details").waitFor();
  for (const width of [1440, 1024, 820, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await page.screenshot({ path: "/tmp/week" + width + ".png" });
    assert(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll(".lane article")].every(
            (el) => el.scrollWidth <= el.clientWidth + 1,
          ),
      ),
    );
  }
  await button("My subscriptions").click();
  await button("Free with antenna").click();
  assert.equal(
    await page.locator(".lane").first().locator("article").count(),
    1,
  );
  await button("Clear all").click();
  await button("Next week").click();
  await button("Open Sat Dec 19 2026").waitFor();
  await button("Previous week").click();
  await button("Open Sun Dec 13 2026").click();
  await page.waitForSelector("article");
  assert.equal(await button("Day").getAttribute("aria-pressed"), "true");
  assert.equal(
    await page.locator("[aria-current=date]").getAttribute("aria-label"),
    "Sun Dec 13 2026",
  );
  console.log("Week passed");
} finally {
  await browser.close();
}
