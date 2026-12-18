import { createHash } from "crypto";
import { isIP } from "node:net";
import geoip from "geoip-lite";
import type { Request } from "express";
import { UAParser } from "ua-parser-js";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

export const hashIp = (ip: string): string =>
  createHash("sha256").update(ip).digest("hex").slice(0, 16);

const normalizeIp = (ip: string): string => ip.trim().replace(/^::ffff:/i, "");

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
  // Render's public ingress supplies the client IP behind Cloudflare.
  if (process.env.RENDER === "true") {
    for (const header of ["cf-connecting-ip", "true-client-ip"]) {
      const ip = normalizeIp(req.get(header) ?? "");
      if (isIP(ip) && !isPrivateOrLocalIp(ip)) return ip;
    }
  }

  const ip = normalizeIp(req.ip ?? req.socket.remoteAddress ?? "");
  return isIP(ip) ? ip : "0.0.0.0";
};

export const getRecordedIpAddress = (ip: string): string | undefined => {
  if (ip === "0.0.0.0" || ip === "::" || (process.env.RENDER === "true" && isPrivateOrLocalIp(ip))) {
    return undefined;
  }
  return ip;
};

interface LocationHint {
  countryCode: string;
  city: string;
}

const getCountryCode = (value?: string) => {
  const code = value?.trim().toUpperCase();
  return code && /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : undefined;
};

export const getGeoFromIp = (ip: string, edgeCountryCode?: string, hint?: LocationHint) => {
  const clean = normalizeIp(ip);
  const local = isPrivateOrLocalIp(clean);
  const geo = !local && isIP(clean) ? geoip.lookup(clean) : null;
  const lookupCode = getCountryCode(geo?.country);
  const hintCode = getCountryCode(hint?.countryCode);
  const code = getCountryCode(edgeCountryCode) ?? lookupCode ?? hintCode;
  const lookupCity = code && code === lookupCode ? geo?.city?.trim() : undefined;
  const hintCity = code && code === hintCode ? hint?.city : undefined;
  return {
    country: toCountryName(code) ?? (local ? "Local" : "Unknown"),
    city: lookupCity || hintCity || (!code && local ? "Development" : undefined),
    region: lookupCity ? geo?.region?.trim() || undefined : undefined,
  };
};

export const getVisitGeo = (req: Request, ip: string, hint?: LocationHint) =>
  getGeoFromIp(ip, process.env.RENDER === "true" ? req.get("cf-ipcountry") : undefined, hint);

const deviceFamilies = new Map([
  ["iphone", "iPhone"],
  ["ipad", "iPad"],
  ["ipod", "iPod"],
  ["android", "Android"],
  ["macintosh", "Macintosh"],
]);

export const isSpecificDeviceModel = (model?: string): boolean =>
  !!model && model.toLowerCase() !== "k" && !deviceFamilies.has(model.toLowerCase());

export const getDeviceModel = ({ userAgent, deviceModel, device, os }: {
  userAgent?: string;
  deviceModel?: string;
  device?: string;
  os?: string;
}): string | undefined => {
  if (deviceModel && isSpecificDeviceModel(deviceModel)) return deviceModel;
  const parsed = userAgent ? new UAParser(userAgent).getDevice().model : undefined;
  if (parsed && isSpecificDeviceModel(parsed)) return parsed;

  const family = deviceFamilies.get(deviceModel?.toLowerCase() ?? "")
    ?? deviceFamilies.get(parsed?.toLowerCase() ?? "");
  if (family) return family;
  if (os === "iOS" && device === "tablet") return "iPad";
  if (os === "Android" || /Android/i.test(userAgent ?? "")) return "Android";
  return undefined;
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
