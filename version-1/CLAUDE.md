# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- Run the scraper: `npx tsx index.ts` (no npm script is defined for this; `type: module` + `tsx` handles TypeScript execution directly, there is no build step)
- Install dependencies: `npm install`
- There is no lint, typecheck, or test setup — `npm test` is a placeholder stub that always exits with an error.

## Architecture

This is a single-file (`index.ts`) DuckDuckGo SERP (Search Engine Results Page) scraper built on Playwright.

- **Browser automation**: launches Firefox via Playwright (`firefox.launch`), non-headless with `slowMo`, navigates to duckduckgo.com, types a hardcoded query into the search box, and waits for results to render.
- **Browser fingerprint rotation**: `browserProfiles` (exported array in `index.ts`) defines a pool of device/locale/timezone/user-agent combinations (Chrome/Firefox/Edge across Windows/Mac/Linux, multiple locales) used to randomize the browsing context per run — one profile is picked randomly in `main()`. Note only Firefox is actually launched in `main()` regardless of a profile's declared `browser` field; the profile pool is aspirational/partially wired.
- **Extraction (`extractSERP`)**: reads the current query from the search input, then scrapes two things directly from the live DOM via Playwright locators:
  - AI Answer box (`[data-react-module-id="wikinlp"]`): answer text plus source links.
  - Organic results (`li[data-layout='organic'] article`): position, title, url, snippet per result card.
- **DOM selector reference**: `ddgs_dom_mapping.txt` documents the exact DuckDuckGo DOM structure/selectors (including obfuscated class names) that `extractSERP` relies on. If DuckDuckGo changes its markup and scraping breaks, check this file first — it's the source of truth for selector paths, and should be updated alongside any selector changes in `index.ts`.
- **Output cleanup (`clean`)**: strips empty strings, nulls, and empty arrays recursively from the result object via a JSON stringify/parse replacer trick before serializing.
- **Output**: writes the cleaned SERP object to `serp.json` and also pretty-prints it to the console. `output.json` in the repo root appears to be a prior run's output artifact.
- Unused imports present in `index.ts` (`JSDOM`, `Readability`, `TurndownService`) suggest a planned but not-yet-implemented feature to fetch and convert linked pages' content to Markdown/readable text — factor this in if extending the scraper to follow result links.

## Working in this repo

- The DuckDuckGo query and CSS selectors are currently hardcoded in `main()`/`extractSERP` rather than parameterized — treat this as a single hardcoded example run, not a general-purpose CLI, unless asked to generalize it.
