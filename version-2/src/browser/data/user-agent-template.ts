import type { BrowserName, OsName } from "./browsers.js";

function osToken(os: OsName, osVersion: string): string {
  switch (os) {
    case "windows":
      return `Windows NT ${osVersion}; Win64; x64`;
    case "macos":
      return `Macintosh; Intel Mac OS X ${osVersion}`;
    case "linux":
      return "X11; Linux x86_64";
  }
}

export function buildUserAgent(
  browser: BrowserName,
  browserVersion: string,
  os: OsName,
  osVersion: string,
): string {
  const platform = osToken(os, osVersion);

  if (browser === "chromium") {
    return `Mozilla/5.0 (${platform}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${browserVersion} Safari/537.36`;
  }

  return `Mozilla/5.0 (${platform}; rv:${browserVersion}) Gecko/20100101 Firefox/${browserVersion}`;
}

export function buildSecChUa(browserVersion: string): string {
  const major = browserVersion.split(".")[0];
  return `"Chromium";v="${major}", "Google Chrome";v="${major}", "Not-A.Brand";v="99"`;
}
