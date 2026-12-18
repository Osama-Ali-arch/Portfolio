import { randomUUID } from "node:crypto";
import type { Response } from "express";
import jwt from "jsonwebtoken";
import { isObjectIdOrHexString } from "mongoose";
import { UAParser } from "ua-parser-js";
import { env } from "../config/env.js";
import { AdminSession } from "../model/AdminSession.model.js";
import { getClientIp, getDeviceModel, getRecordedIpAddress, getVisitGeo } from "../utils/analytics.js";
import { ApiError } from "../utils/ApiError.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { adminSessionsQuerySchema, loginSchema } from "../validators/schemas.js";

export const login = async (req: AuthRequest, res: Response): Promise<void> => {
  const { username, password, deviceModel, iPad } = loginSchema.parse(req.body);

  if (username !== env.ADMIN_USERNAME || password !== env.ADMIN_PASSWORD) {
    throw new ApiError(401, "Invalid credentials");
  }

  const sessionId = randomUUID();
  const token = jwt.sign(
    { username },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN, jwtid: sessionId } as jwt.SignOptions
  );
  const payload = jwt.decode(token);
  if (!payload || typeof payload === "string" || !payload.iat || !payload.exp) {
    throw new Error("Admin session token is missing its lifetime");
  }
  const userAgent = req.get("user-agent");
  const metadata = new UAParser(userAgent ?? "").getResult();
  const device = iPad || metadata.device.type === "tablet" ? "tablet"
    : metadata.device.type === "mobile" ? "mobile" : "desktop";
  const os = iPad ? "iOS" : metadata.os.name;
  const loggedInAt = new Date(payload.iat * 1000);
  const rawIp = getClientIp(req);
  await AdminSession.create({
    username,
    sessionId,
    loggedInAt,
    lastSeenAt: loggedInAt,
    expiresAt: new Date(payload.exp * 1000),
    device,
    deviceModel: getDeviceModel({ userAgent, deviceModel, device, os }),
    browser: metadata.browser.name,
    os,
    ipAddress: getRecordedIpAddress(rawIp),
    ...getVisitGeo(req, rawIp),
  });

  res.set("Cache-Control", "no-store").json({ success: true, token, username });
};

export const me = async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ success: true, username: req.admin?.username });
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  const admin = req.admin;
  if (!admin) throw new ApiError(401, "Unauthorized");
  const id = req.params.id;
  if (id !== undefined && (typeof id !== "string" || !isObjectIdOrHexString(id))) {
    throw new ApiError(400, "Invalid session ID");
  }
  const session = {
    username: admin.username,
    ...(id === undefined ? { sessionId: admin.sessionId } : { _id: id }),
  };
  const now = new Date();
  const { matchedCount } = await AdminSession.updateOne(
    { ...session, loggedOutAt: { $exists: false }, expiresAt: { $gt: now } },
    { $set: { loggedOutAt: now } },
  );
  if (!matchedCount && id !== undefined && !(await AdminSession.exists(session))) {
    throw new ApiError(404, "Session not found");
  }
  if (id !== undefined) {
    res.json({ success: true, isCurrent: id.toLowerCase() === admin.sessionRecordId });
    return;
  }
  res.status(204).end();
};

export const getSessions = async (req: AuthRequest, res: Response): Promise<void> => {
  const admin = req.admin;
  if (!admin) throw new ApiError(401, "Unauthorized");
  const { page, status } = adminSessionsQuerySchema.parse(req.query);
  const now = new Date();
  const pageSize = 20;
  const filter = {
    username: admin.username,
    ...(status === "logged-out" ? { loggedOutAt: { $exists: true } } : {}),
    ...(status === "active" ? { loggedOutAt: { $exists: false }, expiresAt: { $gt: now } } : {}),
    ...(status === "expired" ? { loggedOutAt: { $exists: false }, expiresAt: { $lte: now } } : {}),
  };
  const [sessions, total] = await Promise.all([
    AdminSession.find(filter)
      .sort({ loggedInAt: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .select("sessionId username loggedInAt lastSeenAt expiresAt loggedOutAt device deviceModel browser os ipAddress city region country")
      .lean(),
    AdminSession.countDocuments(filter),
  ]);

  res.set("Cache-Control", "no-store").json({
    success: true,
    data: {
      sessions: sessions.map(({ sessionId, ...session }) => ({
        ...session,
        isCurrent: sessionId === admin.sessionId,
        status: session.loggedOutAt ? "logged-out" : session.expiresAt <= now ? "expired" : "active",
      })),
      total,
      pageSize,
    },
  });
};
