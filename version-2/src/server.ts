import express from "express";
import type { Request, Response } from "express";
import axios from "axios";
import { BrowserSession } from "./browser/session.js";
import { runDuckDuckGoSearch } from "./scraper/search.js";
import { CaptchaDetectedError } from "./scraper/duckduckgo.js";

const app = express();
const PORT = 3000;
const CAPTCHA_WEBHOOK_URL = process.env.CAPTCHA_WEBHOOK_URL;

const session = new BrowserSession();

const captchaState = {
  count: 0,
  lastDetectedAt: null as string | null,
  lastQuery: null as string | null,
};

// Logs and, if CAPTCHA_WEBHOOK_URL is configured, POSTs a fire-and-forget
// alert (e.g. a Slack/Discord incoming webhook) so a human finds out a
// CAPTCHA blocked the scraper without having to poll /captcha-status.
function alertCaptcha(query: string, url: string): void {
  captchaState.count++;
  captchaState.lastDetectedAt = new Date().toISOString();
  captchaState.lastQuery = query;

  console.error(`CAPTCHA detected for query "${query}" at ${url}`);

  if (!CAPTCHA_WEBHOOK_URL) return;

  axios
    .post(CAPTCHA_WEBHOOK_URL, {
      text: `CAPTCHA detected while searching "${query}" (${url})`,
      query,
      url,
      detectedAt: captchaState.lastDetectedAt,
    })
    .catch((error) => {
      console.error("Failed to deliver CAPTCHA webhook alert:", error);
    });
}

// Resolves the container's public IP so the generated browser profile's
// locale/timezone match where the traffic actually appears to come from.
// Falls back to a neutral default if the lookup fails so a flaky network
// check never blocks startup.
async function detectPublicIp(): Promise<string> {
  try {
    const { data } = await axios.get<string>("https://api.ipify.org", {
      timeout: 5000,
    });
    return typeof data === "string" ? data.trim() : "";
  } catch (error) {
    console.error("Failed to detect public IP, using default geo:", error);
    return "";
  }
}

app.get("/search", async (req: Request, res: Response) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!query) {
    res.status(400).json({ error: "Missing required query parameter: q" });
    return;
  }

  try {
    const serp = await session.run(
      (page) => runDuckDuckGoSearch(page, query),
      (error) => {
        if (error instanceof CaptchaDetectedError) {
          alertCaptcha(query, error.url);
          return true;
        }
        return false;
      },
    );
    res.json(serp);
  } catch (error) {
    console.error(error);

    if (error instanceof CaptchaDetectedError) {
      res.status(503).json({ error: "CAPTCHA encountered, try again later" });
      return;
    }

    res.status(502).json({ error: "Failed to fetch search results" });
  }
});

app.get("/captcha-status", (_req: Request, res: Response) => {
  res.json({
    captchaDetected: captchaState.count > 0,
    count: captchaState.count,
    lastDetectedAt: captchaState.lastDetectedAt,
    lastQuery: captchaState.lastQuery,
  });
});

async function shutdown(): Promise<void> {
  await session.close();
  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

async function main(): Promise<void> {
  const ip = await detectPublicIp();
  await session.init(ip);

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
