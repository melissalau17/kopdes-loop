import { Router } from "express";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;

const router = Router();

// This file is a legacy duplicate — the actual auth routes are in auth.routes.ts.
// Kept to avoid import errors if anything references it.

router.post("/login", async (req, res) => {
  res.status(501).json({ error: "Use /api/auth/login instead" });
});

export default router;

