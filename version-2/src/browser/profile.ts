import type { BrowserProfile } from "../@types/index.js";
import { mulberry32, pickWeighted, pick, randInt } from "./random.js";
import {
  OS_WEIGHTS,
  BROWSER_WEIGHTS,
  THEME_WEIGHTS,
  OS_VERSIONS,
  CHROMIUM_VERSIONS,
  FIREFOX_VERSIONS,
  PLATFORM_TOKEN,
  SEC_CH_UA_PLATFORM,
} from "./data/browsers.js";
import { buildUserAgent, buildSecChUa } from "./data/user-agent-template.js";
import { GPU_OPTIONS } from "./data/gpu.js";
import { FONTS } from "./data/fonts.js";
import { HARDWARE_WEIGHTS, HARDWARE_OPTIONS } from "./data/hardware.js";
import { VIEWPORTS } from "./data/viewports.js";
import { resolveGeo } from "./geo.js";

export function generateBrowserProfile(seed: number, ip: string): BrowserProfile {
  const rng = mulberry32(seed);

  const os = pickWeighted(rng, OS_WEIGHTS);
  const browser = pickWeighted(rng, BROWSER_WEIGHTS);
  const theme = pickWeighted(rng, THEME_WEIGHTS);
  const hardwareTier = pickWeighted(rng, HARDWARE_WEIGHTS);

  const osVersion = pick(rng, OS_VERSIONS[os]);
  const browserVersion = pick(
    rng,
    browser === "chromium" ? CHROMIUM_VERSIONS : FIREFOX_VERSIONS,
  );
  const viewport = pick(rng, VIEWPORTS);
  const gpu = pick(rng, GPU_OPTIONS[os]);
  const hardware = pick(rng, HARDWARE_OPTIONS[hardwareTier]);
  const fonts = FONTS[os];

  const geo = resolveGeo(ip);
  const userAgent = buildUserAgent(browser, browserVersion, os, osVersion);

  const headers: Record<string, string> = {
    "Accept-Language": `${geo.locale},en;q=0.9`,
  };

  if (browser === "chromium") {
    headers["sec-ch-ua"] = buildSecChUa(browserVersion);
    headers["sec-ch-ua-mobile"] = "?0";
    headers["sec-ch-ua-platform"] = `"${SEC_CH_UA_PLATFORM[os]}"`;
  }

  return {
    identity: {
      browser,
      browserVersion,
      os,
      osVersion,
      deviceCategory: "desktop",
    },
    userAgent,
    locale: geo.locale,
    languages: [geo.locale, "en"],
    timezoneId: geo.timezoneId,
    viewport,
    screen: {
      width: viewport.width,
      height: viewport.height,
      colorDepth: 24,
      pixelDepth: 24,
      devicePixelRatio: 1,
    },
    hardware: {
      hardwareConcurrency: hardware.hardwareConcurrency,
      deviceMemory: hardware.deviceMemory,
      maxTouchPoints: 0,
    },
    gpu,
    platform: PLATFORM_TOKEN[os],
    headers,
    network: {
      effectiveType: "4g",
      rtt: randInt(rng, 20, 80),
      downlink: randInt(rng, 5, 20),
    },
    fonts,
    context: {
      colorScheme: theme,
      reducedMotion: "no-preference",
      forcedColors: "none",
    },
    fingerprintSeed: seed,
    proxy: null,
  };
}
