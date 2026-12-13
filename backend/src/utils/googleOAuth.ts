import { z } from "zod";

const tokenUrl = "https://oauth2.googleapis.com/token";
const tokenSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().positive(),
  refresh_token: z.string().optional(),
  token_type: z.string().optional(),
});

let cachedToken: { value: string; expiresAt: number } | undefined;

export const searchConsoleScope = "https://www.googleapis.com/auth/webmasters.readonly";

export function clearGoogleAccessTokenCache() {
  cachedToken = undefined;
}

export async function getGoogleAccessToken(options: {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
}): Promise<string | undefined> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: options.clientId,
      client_secret: options.clientSecret,
      refresh_token: options.refreshToken,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    clearGoogleAccessTokenCache();
    return undefined;
  }

  const { access_token, expires_in } = tokenSchema.parse(await response.json());
  cachedToken = {
    value: access_token,
    expiresAt: Date.now() + Math.max(0, expires_in - 60) * 1000,
  };
  return access_token;
}

export async function exchangeGoogleAuthCode(options: {
  clientId: string;
  clientSecret: string;
  code: string;
  redirectUri: string;
}) {
  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: options.clientId,
      client_secret: options.clientSecret,
      code: options.code,
      redirect_uri: options.redirectUri,
      grant_type: "authorization_code",
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Google token exchange failed: ${detail}`);
  }

  return tokenSchema.parse(await response.json());
}

export function buildGoogleAuthUrl(options: {
  clientId: string;
  redirectUri: string;
  scope?: string;
}) {
  const params = new URLSearchParams({
    client_id: options.clientId,
    redirect_uri: options.redirectUri,
    response_type: "code",
    scope: options.scope ?? searchConsoleScope,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}
