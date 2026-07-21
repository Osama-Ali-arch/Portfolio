import { createHash } from "crypto";
import geoip from "geoip-lite";
import type { Request } from "express";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

export const hashIp = (ip: string): string =>
  createHash("sha256").update(ip).digest("hex").slice(0, 16);

const normalizeIp = (ip: string): string => ip.replace(/^::ffff:/, "").trim();

const isPrivateOrLocalIp = (ip: string): boolean => {
  if (ip === "127.0.0.1" || ip === "::1" || ip === "0.0.0.0") return true;
  if (ip.startsWith("192.168.") || ip.startsWith("10.")) return true;
  if (ip.startsWith("172.")) {
    const second = Number(ip.split(".")[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
};

const toCountryName = (code?: string): string | undefined => {
  if (!code) return undefined;
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
};

export const getClientIp = (req: Request): string => {
  const cfIp = req.headers["cf-connecting-ip"];
  if (typeof cfIp === "string" && cfIp.trim()) return normalizeIp(cfIp);

  const realIp = req.headers["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) return normalizeIp(realIp);

  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return normalizeIp(forwarded.split(",")[0] ?? req.ip ?? "0.0.0.0");
  }

  return normalizeIp(req.ip ?? req.socket.remoteAddress ?? "0.0.0.0");
};

export const getGeoFromIp = (ip: string) => {
  const clean = normalizeIp(ip);

  if (isPrivateOrLocalIp(clean)) {
    return { country: "Local", city: "Development", region: undefined };
  }

  const geo = geoip.lookup(clean);
  if (!geo) {
    return { country: "Unknown", city: undefined, region: undefined };
  }

  const city = geo.city?.trim() || undefined;
  const region = geo.region?.trim() || undefined;

  return {
    country: toCountryName(geo.country) ?? geo.country,
    city,
    region,
  };
};

export const parseReferrerDomain = (referrer?: string | null): string => {
  if (!referrer) return "direct";
  try {
    return new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return "direct";
  }
};

export const formatVisitLocation = (visit: {
  city?: string;
  region?: string;
  country?: string;
}): string => {
  const parts = [visit.city, visit.region, visit.country].filter(Boolean);
  return parts.length ? parts.join(", ") : "—";
};
