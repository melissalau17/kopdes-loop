import { Request, Response } from "express";
import * as authService from "./auth.service";
import { ApiError } from "../../middlewares/error.middleware";

export async function registerHandler(req: Request, res: Response) {
  const { email, password, name, koperasiRef } = req.body ?? {};
  if (!email || !password || !name || !koperasiRef) throw new ApiError(400, "Missing required fields");

  const data = await authService.createAppUser({ email, password, name, koperasiRef });
  res.status(201).json(data);
}

export async function loginHandler(req: Request, res: Response) {
  const { email, password } = req.body ?? {};
  if (!email || !password) throw new ApiError(400, "email and password are required");

  const data = await authService.login(email, password);
  res.json({
    user: data.user,
    accessToken: data.token,
  });
}

export async function logoutHandler(req: Request, res: Response) {
  res.status(204).send();
}

export async function meHandler(req: Request, res: Response) {
  res.json({ user: (req as any).user });
}

export async function refreshHandler(req: Request, res: Response) {
  res.status(400).json({ error: "Refresh not supported" });
}