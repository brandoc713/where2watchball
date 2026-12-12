import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ timezoneId: "America/Chicago" });
  page.on("pageerror", (e) => console.log("ERROR", e.message));
  await page.clock.setFixedTime(new Date("2026-12-12T20:00:00Z"));
  await page.goto(process.env.BASE_URL || "http://localhost:3000");
  await page.waitForSelector("article", { timeout: 15000 });
  for (const width of [1440, 1024, 820, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of ["Dark mode", "Light mode"]) {
      await page.getByLabel(name).click();
      await page.waitForTimeout(220);
      assert.equal(
        await page
          .locator("[aria-current=date]")
          .evaluate((el) => getComputedStyle(el).backgroundColor),
        "rgb(125, 249, 255)",
      );
      await page.screenshot({ path: "/tmp/ball" + width + name[0] + ".png" });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
  }
  const abc = page.locator("article").filter({ hasText: "ABC" }).first();
  await abc.locator(".watch").click();
  await abc.getByText(/Disney\+ with ESPN Unlimited/).waitFor();
  const plans = abc.getByRole("button", { name: "ESPN Select vs. Unlimited" });
  await plans.click();
  await abc.getByText(/same email/).waitFor();
  await plans.click();
  await abc.locator(".watch").click();
  const filter = page.getByRole("button", { name: /My subscriptions/ });
  const option = (name) => page.getByRole("button", { name, exact: true });
  await filter.click();
  await option("Prime Video").click();
  await page.getByText("No matching games").waitFor();
  await option("NBA League Pass").click();
  await page.getByText(/6 of 8 matched/).waitFor();
  await option("Free with antenna").click();
  assert.equal(await page.locator("article").count(), 7);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({ path: "/tmp/filters" + width + ".png" });
  }
  await page.reload();
  await page.getByText(/7 of 8 matched/).waitFor();
  await option("Clear all").click();
  assert.equal(await page.locator("article").count(), 8);
  await page.locator("[aria-current=date]").click();
  await page.getByText("How to watch").first().click();
  await page.getByText("What’s a blackout?").click();
  await page.getByText(/A blackout means/).waitFor();
  await page.getByText("Hide scores").click();
  await page.reload();
  await page.getByText("Show scores").waitFor();
  await page.getByLabel("Previous day").click();
  await page.getByText("Reveal score").first().click();
  await page.getByText("Hide score", { exact: true }).first().click();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await page.waitForSelector("article");
  await page.route("**/api/games?*", (r) => r.abort());
  await page.reload();
  await page.getByText(/Updates unavailable/).waitFor();
  await page.waitForSelector("article");
  await page.getByLabel("Next day").click();
  await page.getByText("Schedule unavailable", { exact: true }).waitFor();
  await page.unroute("**/api/games?*");
  await page.getByText("Retry").click();
  await page.waitForSelector("article");
  // Isolate browser-only status transitions from the production providers.
  let status = "Live";
  await page.route("**/api/games?*", (r) =>
    r.fulfill({
      json: {
        games:
          status === "empty"
            ? []
            : [
                {
                  id: "test",
                  start: "2026-12-12T19:00:00Z",
                  teams: ["SAS", "BOS"],
                  status,
                  period: "Q4",
                  score: [95, 98],
                  channels: ["ABC"],
                  subscriptions: [],
                },
              ],
        updated: Date.parse("2026-12-12T20:00:00Z"),
        partial: false,
        stale: false,
      },
    }),
  );
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await page.getByText(/Live · Q4/).waitFor();
  assert.equal(await page.locator(".team b").count(), 0);
  await page.getByText("Show scores").click();
  assert.equal(await page.locator(".team b").count(), 2);
  status = "Final";
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await page.getByText("Reveal score").waitFor();
  assert.equal(await page.locator(".team b").count(), 0);
  await page.getByText("Details").click();
  assert.equal(await page.locator(".team b").count(), 0);
  status = "empty";
  await page.getByLabel("Next day").click();
  await page.getByText("No games scheduled").waitFor();
  console.log("OK");
} finally {
  await browser.close();
}
