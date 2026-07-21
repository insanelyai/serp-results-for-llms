import express from "express";
import type { Request, Response } from "express";
import { runDuckDuckGoSearch } from "./scraper/search.js";

const app = express();
const PORT = 3000;

app.get("/search", async (req: Request, res: Response) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!query) {
    res.status(400).json({ error: "Missing required query parameter: q" });
    return;
  }

  try {
    const serp = await runDuckDuckGoSearch(query, {
      ip: req.ip ?? "",
      headless: true,
    });
    res.json(serp);
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: "Failed to fetch search results" });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
