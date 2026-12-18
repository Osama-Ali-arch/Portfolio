import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AdminSession } from "../model/AdminSession.model.js";
import { ApiError } from "../utils/ApiError.js";

export interface AuthRequest extends Request {
  admin?: { username: string; sessionId: string; sessionRecordId: string };
}

export const authMiddleware = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  let payload;
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new ApiError(401, "Unauthorized");
    }

    const token = header.slice(7);
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (err) {
    next(err instanceof ApiError ? err : new ApiError(401, "Invalid or expired token"));
    return;
  }
  if (typeof payload === "string" || payload.username !== env.ADMIN_USERNAME || typeof payload.jti !== "string") {
    next(new ApiError(401, "Sign in again"));
    return;
  }

  const now = new Date();
  const active = {
    sessionId: payload.jti,
    username: env.ADMIN_USERNAME,
    expiresAt: { $gt: now },
    loggedOutAt: { $exists: false },
  };
  const session = await AdminSession.findOne(active).select("lastSeenAt").lean();
  if (!session) {
    next(new ApiError(401, "Session expired or signed out"));
    return;
  }

  // Track activity at most once a minute instead of writing on every API call.
  const cutoff = new Date(now.getTime() - 60_000);
  if (session.lastSeenAt < cutoff) {
    await AdminSession.updateOne({ ...active, _id: session._id, lastSeenAt: { $lt: cutoff } }, { $max: { lastSeenAt: now } });
  }
  req.admin = { username: active.username, sessionId: active.sessionId, sessionRecordId: session._id.toString() };
  next();
};
