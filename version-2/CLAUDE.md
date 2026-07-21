# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

SERP automation, version 2 (early-stage / prototype). The project scrapes/automates search engine result pages using Playwright, and uses a local LLM (via LM Studio's OpenAI-compatible API) to generate realistic, diverse synthetic browser identities so that automated browser sessions look like distinct real users rather than a fleet of identical bots.

## Commands

- `npm run dev` — runs `src/index.ts` via `tsx` (no build step needed during development).
- There is no test suite, lint config, or build script defined yet.
- TypeScript is configured for type-checking only, not currently wired into a script — run `npx tsc --noEmit` to check types manually.

## Environment

- Requires an LM Studio (or compatible OpenAI API) server running locally at `http://localhost:1234/v1` (see `lib/openai-endpoint.ts`). The `apiKey` is a placeholder (`"lm-studio"`) since LM Studio doesn't enforce auth.
- `.env.local` defines `MODEL_NAME` (not yet consumed in code — the model id `qwen/qwen3.5-9b` is currently hardcoded in `src/browser/user-agent.ts`).
- `.env`, `.env.local`, `output.json`, and `serp.json` are gitignored — treat `output.json`/`serp.json` as generated scrape output, not source.

## Architecture

The core idea is a two-stage identity pipeline:

1. **LLM-generated identity** (`src/browser/user-agent.ts`): calls the local model with a strict system prompt and a JSON-schema-constrained response (`response_format: json_schema`, `strict: true`) to produce a `BrowserIdentity` — high-level traits only (browser family, OS, locale, timezone, theme, viewport, hardware tier, touch). The prompt explicitly excludes anything deterministic (user-agent string, browser/OS versions, headers, fingerprint values, Playwright config) — those are meant to be derived by code afterward, not the LLM, to keep generation both realistic and reproducible.
2. **Deterministic browser profile** (`src/browser/broswer-profile.ts` — note the filename typo, keep it consistent when referencing/importing): intended to expand a `BrowserIdentity` into a full `BrowserProfile` (concrete `userAgent` string, HTTP `headers`, and Playwright `BrowserContextOptions`). This expansion is not yet implemented.

Shared types live in `src/@types/index.ts` (currently just `BrowserIdentity`, duplicated from the shape embedded in the LLM prompt's schema/interface in `user-agent.ts` — keep these two in sync if the schema changes).

`llm-agent.json` is sample/reference output showing the shape of generated identities (currently all near-duplicates — useful as a fixture, not as evidence of real diversity).

All internal imports use explicit `.js` extensions (NodeNext module resolution, ESM, `verbatimModuleSyntax: true`) — this is required by the tsconfig, not a style choice.
