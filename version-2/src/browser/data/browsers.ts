import type { WeightedOption } from "../random.js";

export type BrowserName = "chromium" | "firefox";
export type OsName = "windows" | "macos" | "linux";

export const OS_WEIGHTS: WeightedOption<OsName>[] = [
  { value: "windows", weight: 70 },
  { value: "macos", weight: 20 },
  { value: "linux", weight: 10 },
];

export const BROWSER_WEIGHTS: WeightedOption<BrowserName>[] = [
  { value: "chromium", weight: 80 },
  { value: "firefox", weight: 20 },
];

export const THEME_WEIGHTS: WeightedOption<"light" | "dark">[] = [
  { value: "light", weight: 55 },
  { value: "dark", weight: 45 },
];

export const OS_VERSIONS: Record<OsName, string[]> = {
  windows: ["10.0", "11.0"],
  macos: ["10_15_7", "13_5", "14_5", "15_1"],
  linux: ["x86_64"],
};

export const CHROMIUM_VERSIONS = [
  "124.0.6367.91",
  "123.0.6312.122",
  "122.0.6261.129",
  "121.0.6167.184",
];

export const FIREFOX_VERSIONS = ["124.0", "123.0", "122.0", "121.0"];

export const PLATFORM_TOKEN: Record<OsName, string> = {
  windows: "Win32",
  macos: "MacIntel",
  linux: "Linux x86_64",
};

export const SEC_CH_UA_PLATFORM: Record<OsName, string> = {
  windows: "Windows",
  macos: "macOS",
  linux: "Linux",
};
