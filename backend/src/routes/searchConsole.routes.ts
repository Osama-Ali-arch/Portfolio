import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const tokenUrl = "https://oauth2.googleapis.com/token";
const scope = "https://www.googleapis.com/auth/webmasters.readonly";
const defaultProperty = "https://osama-portfolio-eight.vercel.app/";
const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Los_Angeles", dateStyle: "short" });
const periods = z.enum(["28", "90"]).default("28");
const tokenSchema = z.object({ access_token: z.string().min(1), expires_in: z.number().positive() });
const resultSchema = z.object({
  rows: z.array(z.object({
    keys: z.tuple([z.string(), z.url({ protocol: /^https?$/ })]),
    clicks: z.number().nonnegative(),
    impressions: z.number().nonnegative(),
    ctr: z.number().min(0).max(1),
    position: z.number().positive(),
  })).default([]),
});

let cachedToken: { value: string; expiresAt: number } | undefined;

async function getAccessToken(email: string, privateKey: string) {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;

  const assertion = jwt.sign({ scope }, privateKey.replace(/\\n/g, "\n"), {
    algorithm: "RS256", issuer: email, audience: tokenUrl, expiresIn: "5m",
  });
  const response = await fetch(tokenUrl, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return undefined;

  const { access_token, expires_in } = tokenSchema.parse(await response.json());
  cachedToken = { value: access_token, expiresAt: Date.now() + Math.max(0, expires_in - 60) * 1000 };
  return access_token;
}

const router = Router();
router.get("/", authMiddleware, asyncHandler(async (req, res) => {
  const days = Number(periods.parse(req.query.days));
  const property = process.env.SEARCH_CONSOLE_PROPERTY?.trim() || defaultProperty;
  const email = process.env.SEARCH_CONSOLE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.SEARCH_CONSOLE_PRIVATE_KEY?.trim();
  const endDate = dateFormat.format(new Date());
  const start = new Date(endDate + "T00:00:00Z");
  start.setUTCDate(start.getUTCDate() - days + 1);
  const startDate = start.toISOString().slice(0, 10);
  const report = { property, startDate, endDate, rows: [] };
  res.set("Cache-Control", "private, no-store");

  if (!email || !privateKey) {
    res.json({ success: true, data: { ...report, status: "not_configured" } });
    return;
  }

  try {
    const token = await getAccessToken(email, privateKey);
    if (!token) {
      res.json({ success: true, data: { ...report, status: "access_required" } });
      return;
    }

    const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`;
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ startDate, endDate, dimensions: ["query", "page"], type: "web", dataState: "final", rowLimit: 1000 }),
      signal: AbortSignal.timeout(10000),
    });

    if (response.status === 401 || response.status === 403 || response.status === 404) {
      if (response.status === 401) cachedToken = undefined;
      res.json({ success: true, data: { ...report, status: "access_required" } });
      return;
    }
    if (!response.ok) throw new Error("Search Console request failed");

    const { rows } = resultSchema.parse(await response.json());
    res.json({ success: true, data: {
      ...report,
      status: "ready",
      rows: rows.map(({ keys: [query, page], ...metrics }) => ({ query, page, ...metrics })),
    } });
  } catch {
    res.status(502).json({ success: false, message: "Google Search Console is temporarily unavailable or its server configuration is invalid." });
  }
}));

export default router;
