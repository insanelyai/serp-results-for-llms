import type { Page } from "playwright";

export class CaptchaDetectedError extends Error {
  constructor(public readonly url: string) {
    super(`CAPTCHA detected at ${url}`);
    this.name = "CaptchaDetectedError";
  }
}

const CAPTCHA_SELECTORS = [
  'iframe[src*="captcha" i]',
  'iframe[title*="challenge" i]',
  '[class*="captcha" i]',
  '[id*="captcha" i]',
  "#challenge-running",
];

const CAPTCHA_TEXT_MARKERS = [
  "unusual traffic",
  "verify you are human",
  "are you a robot",
  "complete the security check",
];

export async function detectCaptcha(page: Page): Promise<boolean> {
  for (const selector of CAPTCHA_SELECTORS) {
    if (await page.locator(selector).count()) return true;
  }

  const bodyText = (
    await page
      .locator("body")
      .innerText({ timeout: 2000 })
      .catch(() => "")
  ).toLowerCase();

  return CAPTCHA_TEXT_MARKERS.some((marker) => bodyText.includes(marker));
}

export interface AISource {
  title: string;
  url: string;
}

export interface AIAnswer {
  answer: string;
  sources: AISource[];
}

export interface OrganicResult {
  position: number;
  title: string;
  url: string;
  snippet: string;
}

export interface DuckDuckGoSERP {
  query: string;
  url: string;
  ai?: AIAnswer;
  results: OrganicResult[];
}

export function clean<T extends object>(obj: T): T {
  return JSON.parse(
    JSON.stringify(obj, (_, value) => {
      if (value === "") return undefined;
      if (value === null) return undefined;
      if (Array.isArray(value) && value.length === 0) return undefined;
      return value;
    }),
  );
}

export async function extractSERP(page: Page): Promise<DuckDuckGoSERP> {
  const output: DuckDuckGoSERP = {
    query: "",
    url: page.url(),
    results: [],
  };

  output.query = (await page.locator('input[name="q"]').inputValue()) ?? "";

  const aiBox = page.locator('[data-react-module-id="wikinlp"]');

  if (await aiBox.count()) {
    try {
      const answer =
        (
          await aiBox
            .locator('[data-testid="duckassist-answer-content"]')
            .textContent({ timeout: 3000 })
        )?.trim() ?? "";

      const sources = await aiBox.locator("a[href]").evaluateAll((links) =>
        links.map((link) => ({
          title: (link.textContent ?? "").trim(),
          url: (link as HTMLAnchorElement).href,
        })),
      );

      output.ai = { answer, sources };
    } catch {
      // AI answer box was present but its content never rendered in time —
      // skip it rather than hanging the whole request on a best-effort extra.
    }
  }

  const cards = page.locator("li[data-layout='organic'] article");
  const count = await cards.count();

  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);

    const titleLink = card.locator('a[data-testid="result-title-a"]');

    const title = (await titleLink.textContent())?.trim() ?? "";
    const url = (await titleLink.getAttribute("href")) ?? "";

    const snippet =
      (await card.locator('[data-result="snippet"]').textContent())?.trim() ??
      "";

    output.results.push({ position: i + 1, title, url, snippet });
  }

  return output;
}
