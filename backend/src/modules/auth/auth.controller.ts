import { Request, Response } from "express";
import * as authService from "./auth.service";
import { ApiError } from "../../middlewares/error.middleware";

export async function registerHandler(req: Request, res: Response) {
  const { email, password, ...metadata } = req.body ?? {};
  if (!email || !password) throw new ApiError(400, "email and password are required");

  const data = await authService.register(email, password, metadata);
  res.status(201).json(data);
}

export async function loginHandler(req: Request, res: Response) {
  const { email, password } = req.body ?? {};
  if (!email || !password) throw new ApiError(400, "email and password are required");

  const data = await authService.login(email, password);
  res.json({
    user: data.user,
    accessToken: data.session?.access_token,
    refreshToken: data.session?.refresh_token,
    expiresAt: data.session?.expires_at,
  });
}

export async function logoutHandler(req: Request, res: Response) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) throw new ApiError(400, "Missing bearer token");

  await authService.logout(token);
  res.status(204).send();
}

export async function meHandler(req: Request, res: Response) {
  res.json({ user: req.user });
}

export async function refreshHandler(req: Request, res: Response) {
  const { refreshToken } = req.body ?? {};
  if (!refreshToken) throw new ApiError(400, "refreshToken is required");

  const data = await authService.refreshSession(refreshToken);
  res.json({
    accessToken: data.session?.access_token,
    refreshToken: data.session?.refresh_token,
    expiresAt: data.session?.expires_at,
  });
}