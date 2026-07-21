import { chromium, firefox } from "playwright";
import type { Browser, BrowserContext, Page } from "playwright";
import { generateBrowserProfile } from "./profile.js";
import type { BrowserProfile } from "../@types/index.js";

const MIN_REQUESTS_PER_PAGE = 5;
const MAX_REQUESTS_PER_PAGE = 10;
const DEFAULT_POOL_SIZE = 3;

function randomRotationThreshold(): number {
  return (
    Math.floor(
      Math.random() * (MAX_REQUESTS_PER_PAGE - MIN_REQUESTS_PER_PAGE + 1),
    ) + MIN_REQUESTS_PER_PAGE
  );
}

interface PageSlot {
  page: Page;
  requestCount: number;
  rotateAt: number;
}

// One browser + one context live for the whole process lifetime, holding a
// fixed-size pool of Pages (default 3). Each request checks out exactly one
// free page, uses it, and checks it back in - so a given page is never
// driven by two requests at once, but up to `poolSize` requests run
// concurrently. Requests beyond that wait in a plain FIFO queue keyed off
// page availability. Because every request needs only one resource (a
// page) and always releases it (try/finally), there's no way for two
// requests to end up waiting on each other - no deadlock is possible by
// construction.
//
// A page is recycled - closed and replaced - either after 5-10 requests
// (to shed accumulated per-page state) or immediately after a CAPTCHA hit
// on it (a flagged page/session is likely to keep failing).
export class BrowserSession {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private profile: BrowserProfile | null = null;
  private slots: PageSlot[] = [];
  private freeSlots: number[] = [];
  private waiters: Array<(slotIndex: number) => void> = [];

  async init(ip: string, poolSize: number = DEFAULT_POOL_SIZE): Promise<void> {
    const profile = generateBrowserProfile(Date.now(), ip);
    const engine = profile.identity.browser === "firefox" ? firefox : chromium;

    // No display exists inside the container, so default to headless there;
    // set HEADLESS=false to watch the browser during local `tsx` runs.
    const headless = process.env.HEADLESS !== "false";
    const browser = await engine.launch({ headless });
    const context = await browser.newContext({
      viewport: profile.viewport,
      locale: profile.locale,
      timezoneId: profile.timezoneId,
      colorScheme: profile.context.colorScheme,
      userAgent: profile.userAgent,
      extraHTTPHeaders: profile.headers,
    });

    this.profile = profile;
    this.browser = browser;
    this.context = context;

    for (let i = 0; i < poolSize; i++) {
      const page = await context.newPage();
      this.slots.push({ page, requestCount: 0, rotateAt: randomRotationThreshold() });
      this.freeSlots.push(i);
    }
  }

  getProfile(): BrowserProfile {
    if (!this.profile) throw new Error("BrowserSession not initialized");
    return this.profile;
  }

  // Runs `task` against a checked-out page. `poisoned` should be true if the
  // caller detected the page is unusable for future requests (e.g. hit a
  // CAPTCHA) so it gets recycled immediately instead of being reused.
  async run<T>(
    task: (page: Page) => Promise<T>,
    onPoisoned?: (error: unknown) => boolean,
  ): Promise<T> {
    const slotIndex = await this.acquire();
    const slot = this.slots[slotIndex]!;
    let poisoned = false;

    try {
      return await task(slot.page);
    } catch (error) {
      poisoned = onPoisoned?.(error) ?? false;
      throw error;
    } finally {
      slot.requestCount++;
      const shouldRotate = poisoned || slot.requestCount >= slot.rotateAt;
      await this.checkIn(slotIndex, shouldRotate);
    }
  }

  private acquire(): Promise<number> {
    const freeIndex = this.freeSlots.shift();
    if (freeIndex !== undefined) return Promise.resolve(freeIndex);

    return new Promise((resolve) => {
      this.waiters.push(resolve);
    });
  }

  private async checkIn(slotIndex: number, rotate: boolean): Promise<void> {
    if (rotate) {
      await this.rotatePage(slotIndex);
    }

    const nextWaiter = this.waiters.shift();
    if (nextWaiter) {
      nextWaiter(slotIndex);
    } else {
      this.freeSlots.push(slotIndex);
    }
  }

  private async rotatePage(slotIndex: number): Promise<void> {
    if (!this.context) return;

    const slot = this.slots[slotIndex]!;
    const oldPage = slot.page;
    slot.page = await this.context.newPage();
    await oldPage.close();

    slot.requestCount = 0;
    slot.rotateAt = randomRotationThreshold();
    console.log(
      `Rotated page ${slotIndex}, next rotation in ${slot.rotateAt} requests`,
    );
  }

  async close(): Promise<void> {
    await this.browser?.close();
  }
}
