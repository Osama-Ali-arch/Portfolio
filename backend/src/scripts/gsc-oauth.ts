/**
 * One-time Search Console OAuth setup.
 *
 * 1. Google Cloud Console → APIs & Services → Enable "Google Search Console API"
 * 2. Credentials → Create OAuth client ID → Desktop app
 * 3. Put client id/secret in backend/.env:
 *      SEARCH_CONSOLE_CLIENT_ID=...
 *      SEARCH_CONSOLE_CLIENT_SECRET=...
 * 4. Run: npm run gsc:auth
 * 5. Sign in with the Search Console OWNER Gmail and allow access
 * 6. Copy SEARCH_CONSOLE_REFRESH_TOKEN into .env and Render
 */
import http from "http";
import { exec } from "child_process";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import {
  buildGoogleAuthUrl,
  exchangeGoogleAuthCode,
  searchConsoleScope,
} from "../utils/googleOAuth.js";

const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.env");
dotenv.config({ path: envPath, quiet: true });

const clientId = process.env.SEARCH_CONSOLE_CLIENT_ID?.trim();
const clientSecret = process.env.SEARCH_CONSOLE_CLIENT_SECRET?.trim();
const port = Number(process.env.GSC_OAUTH_PORT || 53682);
const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;

if (!clientId || !clientSecret) {
  console.error("Missing SEARCH_CONSOLE_CLIENT_ID or SEARCH_CONSOLE_CLIENT_SECRET in backend/.env");
  process.exit(1);
}

function openBrowser(url: string) {
  const command =
    process.platform === "win32"
      ? `start "" "${url}"`
      : process.platform === "darwin"
        ? `open "${url}"`
        : `xdg-open "${url}"`;
  exec(command);
}

const authUrl = buildGoogleAuthUrl({
  clientId,
  redirectUri,
  scope: searchConsoleScope,
});

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url || "/", `http://127.0.0.1:${port}`);
    if (requestUrl.pathname !== "/oauth2callback") {
      res.writeHead(404).end("Not found");
      return;
    }

    const error = requestUrl.searchParams.get("error");
    if (error) {
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" }).end(`OAuth error: ${error}`);
      console.error("OAuth error:", error);
      server.close();
      process.exit(1);
    }

    const code = requestUrl.searchParams.get("code");
    if (!code) {
      res.writeHead(400).end("Missing code");
      return;
    }

    const tokens = await exchangeGoogleAuthCode({
      clientId,
      clientSecret,
      code,
      redirectUri,
    });

    if (!tokens.refresh_token) {
      res
        .writeHead(200, { "Content-Type": "text/plain; charset=utf-8" })
        .end("No refresh_token returned. Revoke prior access at https://myaccount.google.com/permissions then run again with prompt=consent.");
      console.error("No refresh_token in response. Revoke app access and retry.");
      server.close();
      process.exit(1);
    }

    const body = [
      "Search Console OAuth connected.",
      "",
      "Add this to backend/.env and Render:",
      "",
      `SEARCH_CONSOLE_CLIENT_ID=${clientId}`,
      `SEARCH_CONSOLE_CLIENT_SECRET=${clientSecret}`,
      `SEARCH_CONSOLE_REFRESH_TOKEN=${tokens.refresh_token}`,
      `SEARCH_CONSOLE_PROPERTY=https://osama-portfolio-eight.vercel.app/`,
      "",
      "You can close this tab.",
    ].join("\n");

    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(body);
    console.log("\n=== Add these to backend/.env and Render ===\n");
    console.log(`SEARCH_CONSOLE_CLIENT_ID=${clientId}`);
    console.log(`SEARCH_CONSOLE_CLIENT_SECRET=${clientSecret}`);
    console.log(`SEARCH_CONSOLE_REFRESH_TOKEN=${tokens.refresh_token}`);
    console.log("SEARCH_CONSOLE_PROPERTY=https://osama-portfolio-eight.vercel.app/\n");
    server.close();
    process.exit(0);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end(message);
    console.error(message);
    server.close();
    process.exit(1);
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Listening on ${redirectUri}`);
  console.log("Opening Google sign-in. Use your Search Console OWNER Gmail.\n");
  console.log(authUrl);
  openBrowser(authUrl);
});
