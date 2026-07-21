import { firefox, devices, type Page } from "playwright";
import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";
import TurndownService from "turndown";
import fs from "fs";

interface AISource {
  title: string;
  url: string;
}

interface AIAnswer {
  answer: string;
  sources: AISource[];
}

interface OrganicResult {
  position: number;
  title: string;
  url: string;
  snippet: string;
}

interface DuckDuckGoSERP {
  query: string;
  url: string;
  ai?: AIAnswer;
  results: OrganicResult[];
}

function clean<T extends object>(obj: T): T {
  return JSON.parse(
    JSON.stringify(obj, (_, value) => {
      if (value === "") return undefined;
      if (value === null) return undefined;
      if (Array.isArray(value) && value.length === 0) return undefined;
      return value;
    }),
  );
}

async function extractSERP(page: Page): Promise<DuckDuckGoSERP> {
  const output: DuckDuckGoSERP = {
    query: "",
    url: page.url(),
    results: [],
  };

  output.query = (await page.locator('input[name="q"]').inputValue()) ?? "";

  // ==========================
  // AI Answer
  // ==========================

  const aiBox = page.locator('[data-react-module-id="wikinlp"]');

  if (await aiBox.count()) {
    const answer =
      (
        await aiBox
          .locator('[data-testid="duckassist-answer-content"]')
          .textContent()
      )?.trim() ?? "";

    const sources = await aiBox.locator("a[href]").evaluateAll((links) =>
      links.map((link) => ({
        title: (link.textContent ?? "").trim(),
        url: (link as HTMLAnchorElement).href,
      })),
    );

    output.ai = {
      answer,
      sources,
    };
  }

  // ==========================
  // Organic Results
  // ==========================

  const cards = page.locator("li[data-layout='organic'] article");

  const count = await cards.count();

  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);

    const title =
      (await card.locator("h2,h3").first().textContent())?.trim() ?? "";

    const url = (await card.locator("a").first().getAttribute("href")) ?? "";

    const snippet =
      (await card.locator("p").last().textContent())?.trim() ?? "";

    output.results.push({
      position: i + 1,
      title,
      url,
      snippet,
    });
  }

  return output;
}

// ==========================
// Browser Profiles
// ==========================

interface BrowserProfile {
  id: string;
  browser: "chromium" | "firefox";
  viewport: { width: number; height: number };
  locale: string;
  timezoneId: string;
  colorScheme: "light" | "dark" | "no-preference" | null;
  userAgent?: string;
  headers: Record<string, string>;
}

export const browserProfiles: BrowserProfile[] = [
  {
    id: "chrome-win-1",
    browser: "chromium",
    viewport: { width: 1920, height: 1080 },
    locale: "en-US",
    timezoneId: "America/New_York",
    colorScheme: "light",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    headers: {
      "Accept-Language": "en-US,en;q=0.9",
    },
  },

  {
    id: "chrome-win-2",
    browser: "chromium",
    viewport: { width: 1536, height: 864 },
    locale: "en-GB",
    timezoneId: "Europe/London",
    colorScheme: "light",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    headers: {
      "Accept-Language": "en-GB,en;q=0.9",
    },
  },

  {
    id: "chrome-mac-1",
    browser: "chromium",
    viewport: { width: 1440, height: 900 },
    locale: "en-US",
    timezoneId: "America/Los_Angeles",
    colorScheme: "light",
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    headers: {
      "Accept-Language": "en-US,en;q=0.9",
    },
  },

  {
    id: "chrome-mac-2",
    browser: "chromium",
    viewport: { width: 1512, height: 982 },
    locale: "en-AU",
    timezoneId: "Australia/Sydney",
    colorScheme: "dark",
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 13_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    headers: {
      "Accept-Language": "en-AU,en;q=0.9",
    },
  },

  {
    id: "firefox-win",
    browser: "firefox",
    viewport: { width: 1920, height: 1080 },
    locale: "en-US",
    timezoneId: "America/Chicago",
    colorScheme: "light",
    headers: {
      "Accept-Language": "en-US,en;q=0.9",
    },
  },

  {
    id: "firefox-linux",
    browser: "firefox",
    viewport: { width: 1600, height: 900 },
    locale: "en-CA",
    timezoneId: "America/Toronto",
    colorScheme: "dark",
    headers: {
      "Accept-Language": "en-CA,en;q=0.9",
    },
  },

  {
    id: "edge-win",
    browser: "chromium",
    viewport: { width: 1366, height: 768 },
    locale: "en-US",
    timezoneId: "America/Denver",
    colorScheme: "light",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Edg/138.0.0.0 Safari/537.36",
    headers: {
      "Accept-Language": "en-US,en;q=0.9",
    },
  },

  {
    id: "chrome-linux",
    browser: "chromium",
    viewport: { width: 1600, height: 900 },
    locale: "en-US",
    timezoneId: "Europe/Berlin",
    colorScheme: "light",
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    headers: {
      "Accept-Language": "en-US,en;q=0.9",
    },
  },

  {
    id: "chrome-india",
    browser: "chromium",
    viewport: { width: 1536, height: 864 },
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
    colorScheme: "light",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    headers: {
      "Accept-Language": "en-IN,en;q=0.9",
    },
  },

  {
    id: "chrome-singapore",
    browser: "chromium",
    viewport: { width: 1728, height: 1117 },
    locale: "en-SG",
    timezoneId: "Asia/Singapore",
    colorScheme: "dark",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    headers: {
      "Accept-Language": "en-SG,en;q=0.9",
    },
  },
];

async function main() {
  const browser = await firefox.launch({
    headless: false,
    slowMo: 50,
  });

  const profile: BrowserProfile | undefined =
    browserProfiles[Math.floor(Math.random() * browserProfiles.length)];

  const context = await browser.newContext({
    ...(profile?.viewport ? { viewport: profile.viewport } : {}),
    ...(profile?.locale ? { locale: profile.locale } : {}),
    ...(profile?.timezoneId ? { timezoneId: profile.timezoneId } : {}),
    colorScheme: profile?.colorScheme ?? null,
    ...(profile?.userAgent ? { userAgent: profile.userAgent } : {}),
    extraHTTPHeaders: profile?.headers ?? {},
  });

  const page = await context.newPage();

  await page.goto("https://duckduckgo.com");

  const searchInput = page.locator('input[name="q"]');

  await searchInput.waitFor();

  await searchInput.click();

  await searchInput.pressSequentially("what is the offical website of kompass india", {
    delay: 80,
  });

  await Promise.all([
    page.waitForLoadState("domcontentloaded"),
    searchInput.press("Enter"),
  ]);

  // Wait until the SERP is actually rendered
  await page.waitForSelector("li[data-layout='organic']", {
    timeout: 15000,
  });

  // Give AI answer a moment if it exists
  await page.waitForTimeout(1000);

  const serp = clean(await extractSERP(page));

  fs.writeFileSync("serp.json", JSON.stringify(serp, null, 2), "utf-8");

  console.dir(serp, {
    depth: null,
    colors: true,
  });

  await browser.close();
}

main();
