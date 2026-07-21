import { randomInt } from "crypto";
import { chromium, firefox } from "playwright";
import { generateBrowserProfile } from "../browser/profile.js";
import { clean, extractSERP, type DuckDuckGoSERP } from "./duckduckgo.js";

export interface SearchOptions {
  ip: string;
  headless?: boolean;
}

export async function runDuckDuckGoSearch(
  query: string,
  { ip, headless = false }: SearchOptions,
): Promise<DuckDuckGoSERP> {
  const seed = randomInt(0, 2 ** 31);
  const profile = generateBrowserProfile(seed, ip);

  const engine = profile.identity.browser === "firefox" ? firefox : chromium;

  const browser = await engine.launch({
    headless,
    slowMo: headless ? 0 : 50,
  });

  try {
    const context = await browser.newContext({
      viewport: profile.viewport,
      locale: profile.locale,
      timezoneId: profile.timezoneId,
      colorScheme: profile.context.colorScheme,
      userAgent: profile.userAgent,
      extraHTTPHeaders: profile.headers,
    });

    const page = await context.newPage();

    await page.goto("https://duckduckgo.com");

    const searchInput = page.locator('input[name="q"]');

    await searchInput.waitFor();
    await searchInput.click();
    await searchInput.pressSequentially(query, { delay: 80 });

    await Promise.all([
      page.waitForLoadState("domcontentloaded"),
      searchInput.press("Enter"),
    ]);

    await page.waitForSelector("li[data-layout='organic']", {
      timeout: 15000,
    });

    await page.waitForTimeout(1000);

    return clean(await extractSERP(page));
  } finally {
    await browser.close();
  }
}
