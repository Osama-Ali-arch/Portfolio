import type { Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { loginSchema } from "../validators/schemas.js";

export const login = async (req: AuthRequest, res: Response): Promise<void> => {
  const { username, password } = loginSchema.parse(req.body);

  if (username !== env.ADMIN_USERNAME || password !== env.ADMIN_PASSWORD) {
    throw new ApiError(401, "Invalid credentials");
  }

  const token = jwt.sign(
    { username },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions
  );

  res.json({ success: true, token, username });
};

export const me = async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ success: true, username: req.admin?.username });
};
