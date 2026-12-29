import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";
import { contactLinks, getVerdict, history, pageIndex, questions, site } from "../src/data/portfolio";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const problems = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const found: string[] = [];
  problems.set(page, found);
  page.on("pageerror", (error) => found.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") found.push(message.text()); });
  page.on("response", (response) => { if (response.status() >= 400) found.push(`${response.status()} ${response.url()}`); });
  await page.goto("/");
});

test.afterEach(async ({ page }) => {
  expect(problems.get(page), "page errors, console errors or failed requests").toEqual([]);
});

const callButton = (page: Page, name: "Ship" | "Hold") => page.getByRole("button", { name, exact: true });

const expectAxeClean = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(", ")}`)).toEqual([]);
};

test.describe("finding me", () => {
  test("header and footer both carry every contact link", async ({ page }) => {
    for (const { label, footerLabel, href } of contactLinks) {
      await expect(page.getByRole("banner").getByRole("link", { name: label, exact: true })).toHaveAttribute("href", href);
      await expect(page.getByRole("contentinfo").getByRole("link", { name: footerLabel, exact: true })).toHaveAttribute("href", href);
    }
  });

  for (const area of ["banner", "contentinfo"] as const) {
    test(`résumé downloads from the ${area} and is a real PDF`, async ({ page }) => {
      const downloading = page.waitForEvent("download");
      await page.getByRole(area).getByRole("link", { name: /résumé/i }).click();
      const download = await downloading;
      expect(download.suggestedFilename()).toBe(site.resume.slice(1));
      const file = readFileSync(await download.path());
      expect(file.subarray(0, 5).toString()).toBe("%PDF-");
      expect(file.byteLength).toBeGreaterThan(10_000);
    });
  }

  for (const { href, label } of pageIndex) {
    test(`page index goes to "${label}"`, async ({ page }) => {
      await page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`${href}$`));
      await expect(page.locator(href).getByRole("heading", { level: 2 })).toBeInViewport();
    });
  }
});

test.describe("ship or hold", () => {
  test("the chatbot story never names an employer", async ({ page }) => {
    const story = await page.locator("#verdict, #chatbot").allTextContents();
    for (const { place } of history) for (const name of place.split(", through ")) expect(story.join(" ")).not.toContain(name);
  });

  test("shows my call before the visitor decides", async ({ page }) => {
    await expect(page.getByTestId("verdict")).toHaveText(getVerdict(null, false));
    await expect(page.locator("#verdict")).toContainText("Unsigned");
  });

  for (const { id, text, answer } of questions) {
    for (const call of ["ship", "hold"] as const) {
      test(`asking "${text}" then choosing ${call}`, async ({ page }) => {
        await page.getByRole("button", { name: text }).click();
        await expect(page.getByText(answer)).toBeVisible();
        await callButton(page, call === "ship" ? "Ship" : "Hold").click();
        await expect(page.getByTestId("verdict")).toHaveText(getVerdict(call, id === "other"));
        await expect(page.locator("#verdict")).toBeInViewport();
        await expect(page.locator("#verdict")).toBeFocused();
      });
    }
  }

  test("remembers the leak was seen even if a safe question came after", async ({ page }) => {
    await page.getByRole("button", { name: questions[2].text }).click();
    await page.getByRole("button", { name: questions[0].text }).click();
    await callButton(page, "Ship").click();
    await expect(page.getByTestId("verdict")).toHaveText(getVerdict("ship", true));
  });

  test("the tag turns green only when released, and turns back", async ({ page }) => {
    const ground = page.locator("[data-call]");
    await callButton(page, "Ship").click();
    await expect(ground).toHaveCSS("background-color", "rgb(124, 192, 143)");
    await callButton(page, "Hold").click();
    await expect(ground).toHaveCSS("background-color", "rgb(244, 185, 10)");
  });
});

test.describe("break this page", () => {
  const breaks = [
    { button: /photo’s description/, check: "pictures" },
    { button: /Fade the text/, check: "contrast" },
    { button: /Point a link/, check: "links" },
    { button: /off the screen/, check: "overflow" },
  ];

  const expectFailing = async (page: Page, expected: string[]) => {
    await expect(page.locator('[data-check][data-passed="pending"]')).toHaveCount(0);
    await expect.poll(() => page.locator('[data-passed="false"]').evaluateAll((rows) => rows.map((row) => row.getAttribute("data-check")))).toEqual(expected);
  };

  for (const { button, check } of breaks) {
    test(`only the ${check} check fails, then recovers`, async ({ page }) => {
      await expectFailing(page, []);
      const control = page.getByRole("button", { name: button });
      await control.click();
      await expectFailing(page, [check]);
      await control.click();
      await expectFailing(page, []);
    });
  }

  test("the visitor sees the outcome without scrolling away from the button", async ({ page }) => {
    await page.getByRole("button", { name: breaks[0].button }).click();
    await expect(page.getByText("1 of 7 checks caught it.", { exact: false })).toBeInViewport();
  });

  test("only the oversized block leaves the screen", async ({ page }) => {
    await page.getByRole("button", { name: breaks[3].button }).click();
    await expectFailing(page, ["overflow"]);
    const escaped = await page.locator("#break *").evaluateAll((elements) =>
      elements.filter((element) => element.getBoundingClientRect().right > document.documentElement.clientWidth + 1).map((element) => element.textContent));
    expect(escaped).toEqual(["This block is too wide on purpose."]);
  });

  test("the block that runs off the screen never covers the results", async ({ page }) => {
    await page.getByRole("button", { name: breaks[3].button }).click();
    await expectFailing(page, ["overflow"]);
    const note = page.getByText("Not checked here", { exact: false });
    await note.scrollIntoViewIfNeeded();
    const isOnTop = await note.evaluate((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return [0.1, 0.5, 0.9].every((share) => element.contains(document.elementFromPoint(left + width * 0.3, top + height * share)));
    });
    expect(isOnTop).toBe(true);
  });

  test("all four breaks are caught together", async ({ page }) => {
    for (const { button } of breaks) await page.getByRole("button", { name: button }).click();
    await expectFailing(page, ["contrast", "overflow", "pictures", "links"]);
    await expect(page.getByText("4 of 7 checks caught it.", { exact: false })).toBeVisible();
  });
});

test.describe("access", () => {
  test("axe finds no WCAG AA problems on arrival", async ({ page }) => { await expectAxeClean(page); });

  for (const name of ["Ship", "Hold"] as const) {
    test(`axe finds no WCAG AA problems after ${name}`, async ({ page }) => {
      await page.getByRole("button", { name: questions[2].text }).click();
      await callButton(page, name).click();
      await expectAxeClean(page);
    });
  }

  test("the whole decision works from the keyboard", async ({ page }) => {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
    for (let press = 0; press < 3; press += 1) await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: questions[2].text })).toBeFocused();
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(callButton(page, "Hold")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("verdict")).toHaveText(getVerdict("hold", true));
  });

  test("every control can be reached by Tab and shows a focus ring", async ({ page }) => {
    const total = await page.locator("a[href], button").count();
    for (let index = 0; index < total; index += 1) {
      await page.keyboard.press("Tab");
      const control = page.locator("a[href], button").nth(index);
      await expect(control).toBeFocused();
      await expect(control).toHaveCSS("outline-style", "solid");
    }
  });

  test("reduced motion jumps instead of scrolling smoothly", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await callButton(page, "Hold").click();
    const top = await page.locator("#verdict").evaluate((element) => Math.round(element.getBoundingClientRect().top));
    expect(Math.abs(top)).toBeLessThanOrEqual(1);
  });

  test("nothing scrolls sideways", async ({ page }) => {
    const { scrollWidth, clientWidth } = await page.evaluate(() => {
      const { scrollWidth: scroll, clientWidth: client } = document.documentElement;
      return { scrollWidth: scroll, clientWidth: client };
    });
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    await page.evaluate(() => window.scrollTo(200, 0));
    expect(await page.evaluate(() => window.scrollX)).toBe(0);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the case studies, my call and the contact links are still there", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("verdict")).toBeVisible();
    for (const { href } of pageIndex) await expect(page.locator(href).getByRole("heading", { level: 2 })).toBeVisible();
    await expect(page.getByRole("banner").getByRole("link", { name: "Résumé" })).toBeVisible();
  });
});
