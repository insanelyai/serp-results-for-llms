import geoip from "geoip-lite";

export interface GeoResult {
  country: string;
  timezoneId: string;
  locale: string;
}

// Countries where en-<country> is a natural OS/browser locale on its own.
// Everything else still reports English (language is always English),
// but falls back to en-GB rather than fabricating a mismatched locale.
const ANGLOPHONE_COUNTRIES = new Set([
  "US",
  "GB",
  "CA",
  "AU",
  "NZ",
  "IE",
  "ZA",
  "IN",
  "SG",
  "PH",
]);

const DEFAULT_GEO: GeoResult = {
  country: "US",
  timezoneId: "America/New_York",
  locale: "en-US",
};

export function resolveGeo(ip: string): GeoResult {
  const lookup = geoip.lookup(ip);

  if (!lookup?.timezone || !lookup.country) {
    return DEFAULT_GEO;
  }

  const country = lookup.country;
  const locale = ANGLOPHONE_COUNTRIES.has(country) ? `en-${country}` : "en-GB";

  return {
    country,
    timezoneId: lookup.timezone,
    locale,
  };
}
