/**
 * Books closed (issue #164), against the compiled production build.
 *
 * Runs in the `books-closed-desktop` (1440x900) and `books-closed-mobile`
 * (390x844) projects, both served from the real `vite build --mode production`
 * artifact, which is exactly the configuration a deployment ships. The local
 * measurement fixture keeps bookings open for its own specs, so it is
 * deliberately not used here.
 *
 * Acceptance criteria covered:
 *   - "Our books are closed for now" is visible near the top of the homepage
 *     without opening a menu or scrolling;
 *   - the full approved notice replaces the inquiry form, and `/#inquiry-form`
 *     plus every saved `/?service=<slug>#inquiry-form` link lands on it;
 *   - no page invites couples to submit a new booking request;
 *   - general contact details are still available for existing clients;
 *   - no waitlist and no promised reopening date.
 */

import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures/measurement.ts";

const HEADLINE = "Our books are closed for now.";
const BODY =
  "Thank you for thinking of Femme Events for your celebration. We’re not accepting new bookings at this time.";

const SERVICE_SLUGS = ["in-your-corner", "getting-it-together", "the-full-femme"];

/**
 * Every routed page, each with the element that proves the (lazy) route has
 * actually rendered. Reading the page before then would only see the shared
 * navbar and footer, and pass vacuously.
 */
const ROUTES: { path: string; ready: string }[] = [
  { path: "/", ready: '[data-testid="books-closed-banner"]' },
  { path: "/about", ready: '[data-testid="books-closed-callout"]' },
  { path: "/what-happens-next", ready: '[data-testid="books-closed-callout"]' },
  { path: "/journal", ready: "h1" },
];

/** Calls to action that invite a new booking request. None may remain. */
const BOOKING_INVITATIONS = [
  /start your inquiry/i,
  /start your journey/i,
  /start planning with us/i,
  /book now/i,
  /let['’]s chat/i,
  /get in touch/i,
  /ask us directly/i,
  /send inquiry/i,
  /fill out (an|our|the) inquiry/i,
  /inquiry form/i,
  /free consultation/i,
  /ready to chat dates/i,
  /try me/i,
];

const WAITLIST_OR_DATE = [
  /wait\s?-?list/i,
  /re-?open/i,
  /back (soon|in)/i,
  /\b20\d\d\b/,
  /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i,
  /\b(spring|summer|autumn|fall|winter)\b/i,
];

/**
 * Console errors raised while the page runs. The shared fixture refuses every
 * non-loopback request, and Chromium reports each refusal as a console error;
 * those are the fixture's own doing and are filtered, nothing else is.
 */
function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    if (/ERR_BLOCKED_BY_CLIENT/.test(message.text())) return;
    errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "no horizontal overflow").toBeLessThanOrEqual(0);
}

async function expectNoticeInView(page: Page) {
  const notice = page.getByTestId("books-closed-notice");
  await expect(notice).toBeVisible();
  await expect(notice.getByRole("heading", { name: HEADLINE })).toBeVisible();
  await expect(notice.getByText(BODY, { exact: true })).toBeVisible();
  // ScrollToHash lands on the anchor once the page has rendered.
  await expect(page.locator("#inquiry-form")).toBeInViewport();
  await expect(page.getByRole("heading", { name: HEADLINE })).toBeInViewport();
  // The inquiry form is not rendered while books are closed.
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.locator("#firstName")).toHaveCount(0);
}

test("the homepage shows the closed notice near the top without a menu or scrolling", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("/");

  const banner = page.getByTestId("books-closed-banner");
  await expect(banner).toHaveText(HEADLINE);
  await expect(banner).toBeVisible();
  await expect(banner).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // No menu was opened to see it.
  await expect(page.locator("#mobile-nav-panel")).toHaveCount(0);
  // It is a notice, not a link to a booking flow.
  expect(await banner.evaluate((el) => el.closest("a"))).toBeNull();

  await expectNoHorizontalOverflow(page);
  expect(errors).toEqual([]);
});

test("/#inquiry-form lands on the full approved notice in place of the form", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("/#inquiry-form");
  await expectNoticeInView(page);

  const text = (await page.getByTestId("books-closed-notice").innerText()).trim();
  expect(text, "no em dash in the new copy").not.toContain("—");
  for (const pattern of WAITLIST_OR_DATE) expect(text).not.toMatch(pattern);

  await expectNoHorizontalOverflow(page);
  expect(errors).toEqual([]);
});

test("a /#inquiry-form landing settles at the top of the notice at full speed", async ({
  browser,
  baseURL,
}) => {
  // A fresh context without the shared fixture's catch-all request handler:
  // routing every local asset through it slows loading enough to hide the
  // reflow this checks for. Only non-loopback requests are intercepted (and
  // refused); the compiled build makes none.
  const context = await browser.newContext({ viewport: test.info().project.use.viewport ?? undefined });
  const remote: string[] = [];
  await context.route(/^(?!https?:\/\/(127\.0\.0\.1|localhost)[:/])/, async (route) => {
    remote.push(route.request().url());
    await route.abort("blockedbyclient");
  });
  const page = await context.newPage();
  const errors = collectConsoleErrors(page);

  await page.goto(`${baseURL}/#inquiry-form`);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(3500);

  const position = await page.evaluate(() => ({
    top: Math.round(document.getElementById("inquiry-form")?.getBoundingClientRect().top ?? -1),
    viewport: window.innerHeight,
  }));
  // Images above the notice finish loading mid-scroll; without re-alignment the
  // visitor stopped hundreds of pixels short. The notice must sit near the top.
  expect(position.top, JSON.stringify(position)).toBeGreaterThanOrEqual(0);
  expect(position.top, JSON.stringify(position)).toBeLessThan(position.viewport / 3);
  await expect(page.getByRole("heading", { name: HEADLINE })).toBeInViewport({ ratio: 1 });
  expect(remote).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
});

for (const slug of SERVICE_SLUGS) {
  test(`a saved ${slug} package link still lands on the notice`, async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(`/?service=${slug}#inquiry-form`);
    await expectNoticeInView(page);
    expect(errors).toEqual([]);
  });
}

test("in-page links to the inquiry anchor land on the notice", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("/about");
  await expect(page.getByTestId("books-closed-callout")).toBeVisible();
  // Client-side navigation to the saved anchor from a secondary route.
  await page.evaluate(() => {
    window.history.pushState({}, "", "/?service=the-full-femme#inquiry-form");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expectNoticeInView(page);
  expect(errors).toEqual([]);
});

test("the navigation offers contact, not an inquiry, on desktop and mobile", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open menu" });
  if (await toggle.isVisible()) {
    await toggle.click();
    const panel = page.locator("#mobile-nav-panel");
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("link", { name: "Contact" })).toBeVisible();
    await expect(panel.getByRole("link", { name: /inquiry/i })).toHaveCount(0);
    await panel.getByRole("link", { name: "Contact" }).click();
  } else {
    const nav = page.locator("nav");
    await expect(nav.getByRole("link", { name: /inquiry/i })).toHaveCount(0);
    await nav.getByRole("link", { name: "Contact" }).click();
  }
  await expectNoticeInView(page);
});

for (const { path: route, ready } of ROUTES) {
  test(`${route} invites no new booking requests and keeps contact details`, async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(route);
    await expect(page.locator(ready).first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    await page.locator("footer").scrollIntoViewIfNeeded();

    // Expand every FAQ answer so collapsed copy is checked too.
    const faqButtons = page.locator("section button[aria-expanded='false']");
    for (let i = (await faqButtons.count()) - 1; i >= 0; i--) {
      await faqButtons.nth(i).click();
    }

    const text = await page.locator("body").innerText();
    for (const pattern of BOOKING_INVITATIONS) {
      expect(text, `no "${pattern.source}" on ${route}`).not.toMatch(pattern);
    }
    expect(text).not.toMatch(/wait\s?-?list/i);
    await expect(page.locator("form")).toHaveCount(0);

    // General contact details stay up for existing clients.
    const footer = page.locator("footer");
    await expect(footer.locator('a[href="mailto:amanda@femmeevents.com"]')).toBeVisible();
    await expect(footer.locator('a[href="tel:6786445257"]')).toBeVisible();

    await expectNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });
}

test("the destination-wedding FAQ answer does not invite a new booking", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("/");
  await expect(page.getByTestId("books-closed-banner")).toBeVisible();

  const question = page.getByRole("button", { name: "Do you do destination weddings?" });
  await question.scrollIntoViewIfNeeded();
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");

  const answer = page.getByText(
    "We love a destination wedding, but we're not taking on new bookings right now.",
    { exact: true },
  );
  await expect(answer).toBeVisible();
  const text = (await answer.innerText()).trim();
  expect(text).not.toMatch(/try me/i);
  expect(text, "no em dash in the new copy").not.toContain("—");
  await expect(page.getByText(/try me/i)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the notice keeps email and phone available for existing clients", async ({ page }) => {
  await page.goto("/#inquiry-form");
  const notice = page.getByTestId("books-closed-notice");
  await expect(notice.locator('a[href="mailto:amanda@femmeevents.com"]')).toBeVisible();
  await expect(notice.locator('a[href="tel:6786445257"]')).toBeVisible();
});

test("service packages show a closed status instead of a Book Now link", async ({ page }) => {
  await page.goto("/#services");
  const statuses = page.getByTestId("service-books-closed");
  await expect(statuses).toHaveCount(SERVICE_SLUGS.length);
  for (let i = 0; i < SERVICE_SLUGS.length; i++) {
    expect(await statuses.nth(i).evaluate((el) => el.closest("a"))).toBeNull();
  }
  await expect(page.locator('a[href*="service="]')).toHaveCount(0);
});
