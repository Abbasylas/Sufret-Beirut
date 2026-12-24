import { test, expect } from "@playwright/test";
import { join } from "node:path";
import source from "../data/menu.json";
// Exercise the real static export without depending on a port, DNS or a live map provider.
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== "sufret.test") return route.abort();
    return route.fulfill({
      path: join(
        process.cwd(),
        "out",
        u.pathname,
        u.pathname.endsWith("/") ? "index.html" : "",
      ),
    });
  });
});
test("every source item, description, tag and price in both currencies", async ({
  page,
}) => {
  await page.goto("/menu/");
  await expect(page.locator("html")).not.toHaveAttribute("data-sunrise", "on");
  const groupLabels = ["Food", "Drinks", "Tobacco"];
  for (const [idx, group] of source.menu.entries()) {
    await page
      .getByRole("button", { name: groupLabels[idx], exact: true })
      .click();
    const items = group.sections.flatMap((s) => s.items);
    expect(items.length).toBe([76, 54, 11][idx]);
    const rows = page.locator(".dish");
    await expect(rows).toHaveCount(items.length);
    const values = await rows.evaluateAll((nodes) =>
      nodes.map((r) => ({
        name: r.querySelector("h3")!.textContent!.toUpperCase(),
        description: r.querySelector("p")?.textContent || "",
        allergens: Array.from(
          r.querySelectorAll(".tags li"),
          (a) => a.textContent,
        ),
      })),
    );
    expect(values).toEqual(
      items.map(({ name, description, allergens }) => ({
        name,
        description,
        allergens,
      })),
    );
    for (const ll of [true, false]) {
      await page
        .getByRole("button", { name: ll ? "LBP" : "USD", exact: true })
        .click();
      expect(await page.locator(".price").allTextContents()).toEqual(
        items.map((i) =>
          ll
            ? (i.price_usd * 90000).toLocaleString("en-US") + " LL"
            : "$" + i.price_usd.toFixed(2),
        ),
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(360);
    }
    if (idx) await expect(page.locator(".adult")).toContainText("adults only");
  }
  const menu = JSON.parse(
    await page.locator('script[type="application/ld+json"]').innerText(),
  )["@graph"][1];
  expect(
    menu.hasMenuSection.flatMap((g: any) =>
      g.hasMenuSection.flatMap((s: any) => s.hasMenuItem),
    ).length,
  ).toBe(141);
});
test("search, exclusion, keyboard dialog and empty state", async ({ page }) => {
  await page.goto("/menu/");
  const search = page.getByRole("searchbox");
  await search.fill("tAhInI");
  await expect(page.locator(".dish")).toHaveCount(4);
  await page.getByRole("button", { name: "Allergens" }).press("Enter");
  await expect(page.getByRole("checkbox")).toHaveCount(10);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByRole("button", { name: "Allergens" }).click();
  await page.getByLabel("Sesame Seeds", { exact: true }).check();
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.locator(".dish")).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("No matching");
  await page.getByText("Reset filters and search").click();
  await expect(page.locator(".dish")).toHaveCount(76);
  await search.fill("Halloumi");
  await expect(page.locator(".dish")).toHaveCount(
    source.menu[0].sections
      .flatMap((s) => s.items)
      .filter((i) => /halloumi/i.test(i.name + " " + i.description)).length,
  );
});
test("morning shortcut, scrolling and deep links", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-22T07:00:00Z"));
  await page.goto("/menu/");
  await page.getByRole("link", { name: "Jump to Breakfast" }).click();
  await expect(page.locator(".rail .selected")).toHaveText("Breakfast");
  await page.locator('.rail a[href="#manakish"]').click();
  await expect(page.locator(".rail .selected")).toHaveText("Manakish");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator(".rail .selected")).toHaveText("Armashet");
  await page.clock.setFixedTime(new Date("2026-12-22T16:00:00Z"));
  await page.goto("/menu/#cold-mezze-hummus");
  await expect(page.locator("#cold-mezze-hummus")).toBeInViewport();
  await expect(page.locator(".jump")).toHaveCount(0);
});
test("gluten filter", async ({ page }) => {
  await page.goto("/menu/");
  const rows = page.locator(".dish");
  const gluten = page.getByRole("button", { name: "Avoid gluten" });
  const food = source.menu[0].sections.flatMap((s) => s.items);
  await gluten.click();
  await expect(gluten).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(
    food.filter((i) => !i.allergens.includes("Gluten")).length,
  );
  await expect(page.locator(".tags", { hasText: "Gluten" })).toHaveCount(0);
  await expect(page.locator("#hot-mezze-fries .ask")).toBeVisible();
  await expect(page.locator("#cold-mezze-hummus .ask")).toHaveCount(0);
  // One setting, shown both as a button and in the dialog.
  await page.getByRole("button", { name: "Allergens" }).click();
  await expect(page.getByLabel("Gluten", { exact: true })).toBeChecked();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Drinks", exact: true }).click();
  await expect(page.locator("#beer")).toHaveCount(0);
  await expect(page.locator("#water .ask")).toHaveCount(0);
  await expect(page.locator("#juices .ask")).toHaveCount(1);
  await page.getByRole("button", { name: "Tobacco", exact: true }).click();
  await expect(rows).toHaveCount(11);
  await expect(gluten).toHaveCount(0);
  await page.getByRole("button", { name: "Food", exact: true }).click();
  await page.getByText("Reset filters and search").click();
  await expect(rows).toHaveCount(76);
});
test("every section is reachable from the bar and the overview", async ({
  page,
}) => {
  await page.goto("/menu/");
  const dialog = page.getByRole("dialog");
  const open = page.getByRole("button", { name: "All sections" });
  await expect(page.locator(".rail a")).toHaveCount(12);
  await page.locator('.rail a[href="#desserts"]').click();
  await open.click();
  await expect(dialog.getByRole("link")).toHaveCount(12);
  await dialog.getByRole("button", { name: "Drinks" }).click();
  await expect(dialog.getByRole("link")).toHaveCount(14);
  await expect(dialog.getByText("More", { exact: true })).toHaveCount(0);
  await dialog.getByRole("link", { name: "Whiskey" }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator(".rail .selected")).toHaveText("Whiskey");
  await expect(page.locator("#whiskey h2")).toBeInViewport();
  // The heading must clear the sticky bar.
  const [bar, heading] = await Promise.all(
    [".rail", "#whiskey h2"].map((s) => page.locator(s).boundingBox()),
  );
  expect(heading!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height);
});
for (const [width, height] of [
  [360, 640],
  [1440, 1100],
])
  test(`every tab and overview link works at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/menu/");
    const depth = await page.evaluate(() => history.length);
    for (const group of ["Food", "Drinks"]) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.locator(".mode").getByRole("button", { name: group }).click();
      const names = await page.locator(".strip a").allTextContents();
      // Backwards as well, since the last sections cannot reach the bar.
      for (const name of [...names, ...names.toReversed()]) {
        await page
          .locator(".strip")
          .getByRole("link", { name, exact: true })
          .click();
        await expect(page.locator(".strip .selected")).toHaveText(name);
        await expect(page.locator(".strip .selected")).toBeInViewport({
          ratio: 0.99,
        });
        await expect(
          page.getByRole("heading", { name, exact: true, level: 2 }),
        ).toBeInViewport();
      }
      for (const name of names) {
        await page.getByRole("button", { name: "All sections" }).click();
        await page
          .getByRole("dialog")
          .getByRole("link", { name, exact: true })
          .click();
        await expect(page.locator(".strip .selected")).toHaveText(name);
      }
    }
    // Back leaves the menu instead of replaying every tap.
    expect(await page.evaluate(() => history.length)).toBe(depth);
  });
test("links open sections and dishes in any group", async ({ page }) => {
  for (const [id, group] of [
    ["manakish", "Food"],
    ["whiskey", "Drinks"],
    ["beer-almaza", "Drinks"],
    ["tobacco", "Tobacco"],
  ]) {
    await page.goto("about:blank");
    await page.goto("/menu/#" + id);
    await expect(page.locator(".mode [aria-pressed=true]").first()).toHaveText(
      group,
    );
    await expect(page.locator("#" + id)).toBeInViewport();
  }
});
test("mouse arrows reach every tab", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/menu/");
  const last = page.locator('.strip a[href="#allitah"]');
  const [back, next] = await page.locator(".pager button").all();
  await expect(last).not.toBeInViewport({ ratio: 0.99 });
  await expect(back).toBeDisabled();
  await next.click();
  await expect(last).toBeInViewport({ ratio: 0.99 });
  await expect(next).toBeDisabled();
  await back.click();
  await expect(back).toBeDisabled();
});
test("blank space inside a full-screen dialog keeps it open", async ({
  page,
}) => {
  await page.goto("/menu/");
  await page.getByRole("button", { name: "Allergens" }).click();
  const dialog = page.getByRole("dialog");
  await page.getByLabel("Milk", { exact: true }).check();
  await page.mouse.click(180, 812);
  await expect(dialog).toBeVisible();
  await expect(page.getByLabel("Milk", { exact: true })).toBeChecked();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.mouse.click(10, 10);
  await expect(dialog).not.toBeVisible();
});
test("search points to matches in other groups", async ({ page }) => {
  await page.goto("/menu/");
  await page.getByRole("searchbox").fill("almaza");
  await expect(page.getByRole("status")).toContainText("No matching");
  await page.getByRole("button", { name: "2 more in Drinks" }).click();
  await expect(page.locator(".dish")).toHaveCount(2);
});
test("sunrise once per session and reduced motion", async ({ page }) => {
  await page.addInitScript(() =>
    document.addEventListener("animationstart", (e) => {
      if (e.animationName === "signature") document.body.dataset.played = "yes";
    }),
  );
  await page.goto("/");
  await expect(page.locator("body")).toHaveAttribute("data-played", "yes");
  await expect(page.locator("html")).not.toHaveAttribute("data-sunrise", "on");
  await page.reload();
  expect(await page.locator("html").getAttribute("data-sunrise")).toBeNull();
  await page.evaluate(() => sessionStorage.clear());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".intro-logo")).toBeHidden();
  await expect(page.locator("body")).not.toHaveAttribute("data-played", "yes");
});
test("360px, desktop, and RTL layout", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [360, 1280])
    for (const path of ["/", "/menu/", "/visit/"]) {
      await page.setViewportSize({ width, height: 816 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      for (const dir of ["ltr", "rtl"]) {
        await page.evaluate((x) => {
          document.documentElement.dir = x;
        }, dir);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        if (process.env.QA_SHOTS && dir === "ltr")
          await page.screenshot({
            path:
              process.env.QA_SHOTS +
              "/" +
              (path.replaceAll("/", "") || "home") +
              width +
              ".png",
          });
      }
    }
});
