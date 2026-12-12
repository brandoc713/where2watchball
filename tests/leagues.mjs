import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ timezoneId: "America/Chicago" });
  page.setDefaultTimeout(10000);
  await page.clock.setFixedTime(new Date("2026-12-12T20:00:00Z"));
  await page.goto(process.env.BASE_URL || "http://localhost:3000");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const check = async (name) => {
    for (const width of [1440, 1024, 820, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 860 });
      await page.screenshot({
        path: "/tmp/" + name + width + ".png",
        animations: "disabled",
      });
      assert(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll("article")].every(
              (el) => el.scrollWidth <= el.clientWidth + 1,
            ),
        ),
        name + " " + width,
      );
    }
  };
  await page.waitForSelector("article");
  await button("NFL").click();
  await page.getByText(/Next game day/).click();
  await page.getByText("Kansas City Chiefs").waitFor();
  await button("My subscriptions").click();
  await button("NFL Sunday Ticket").click();
  assert.equal(await page.locator("article").count(), 12);
  await button("How to watch").first().click();
  await button("How do local games work?").click();
  await check("football");
  await button("Week").click();
  await page.waitForSelector(".lane article");
  await button("NBA").click();
  await button("Team").click();
  await page.locator("select").selectOption("LAL");
  await page.waitForSelector(".datedRow");
  const rows = page.locator(".datedRow");
  console.log("Rows", await rows.count());
  assert((await rows.count()) > 0);
  assert.equal(
    await rows.filter({ hasText: "Los Angeles Lakers" }).count(),
    await rows.count(),
  );
  assert.equal(await rows.locator(".team b").count(), 0);
  await rows.first().locator(".watch").click();
  await check("nbaTeam");
  await button("Today").click();
  await page.waitForSelector("article");
  assert.equal(await button("Day").getAttribute("aria-pressed"), "true");
  console.log("Pass");
} finally {
  await browser.close();
}
