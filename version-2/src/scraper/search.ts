import type { Page } from "playwright";
import {
  clean,
  detectCaptcha,
  extractSERP,
  CaptchaDetectedError,
  type DuckDuckGoSERP,
} from "./duckduckgo.js";

export async function runDuckDuckGoSearch(
  page: Page,
  query: string,
): Promise<DuckDuckGoSERP> {
  await page.goto("https://duckduckgo.com");

  if (await detectCaptcha(page)) {
    throw new CaptchaDetectedError(page.url());
  }

  const searchInput = page.locator('input[name="q"]');

  await searchInput.waitFor();
  await searchInput.click();
  await searchInput.pressSequentially(query, { delay: 80 });

  await Promise.all([
    page.waitForLoadState("domcontentloaded"),
    searchInput.press("Enter"),
  ]);

  try {
    await page.waitForSelector("li[data-layout='organic']", {
      timeout: 15000,
    });
  } catch (error) {
    if (await detectCaptcha(page)) {
      throw new CaptchaDetectedError(page.url());
    }
    throw error;
  }

  await page.waitForTimeout(1000);

  return clean(await extractSERP(page));
}
