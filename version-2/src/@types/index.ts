export type BrowserName = "chromium" | "firefox";
export type OsName = "windows" | "macos" | "linux";

export interface BrowserProfile {
  identity: {
    browser: BrowserName;
    browserVersion: string;
    os: OsName;
    osVersion: string;
    deviceCategory: "desktop";
  };

  userAgent: string;

  locale: string;
  languages: string[];
  timezoneId: string;

  viewport: { width: number; height: number };
  screen: {
    width: number;
    height: number;
    colorDepth: number;
    pixelDepth: number;
    devicePixelRatio: number;
  };

  hardware: {
    hardwareConcurrency: number;
    deviceMemory: number;
    maxTouchPoints: number;
  };

  gpu: {
    vendor: string;
    renderer: string;
  };

  platform: string;

  headers: Record<string, string>;

  network: {
    effectiveType: string;
    rtt: number;
    downlink: number;
  };

  fonts: string[];

  context: {
    colorScheme: "light" | "dark";
    reducedMotion: "no-preference";
    forcedColors: "none";
  };

  fingerprintSeed: number;

  proxy: null;
}
