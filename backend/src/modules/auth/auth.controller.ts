import { Request, Response } from "express";
import * as authService from "./auth.service";
import { ApiError } from "../../middlewares/error.middleware";

export async function registerHandler(req: Request, res: Response) {
  // Registration disabled — shared DB does not allow creating custom user tables.
  res.status(501).json({ error: "Registration is not available in this hackathon environment" });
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