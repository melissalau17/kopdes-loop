import { Router } from "express";
import { z } from "zod";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;
import { requireApiKey } from "../../middlewares/auth.middleware";

const router = Router();

const logSchema = z.object({
  whatsapp: z.string(),
  message: z.string(),
  response: z.string().optional(),
  intent: z
    .enum(["CHECK_STOCK", "UPDATE_STOCK", "CREATE_TRANSACTION", "DAILY_SUMMARY", "RESTOCK_RECOMMENDATION"])
    .optional(),
  toolUsed: z.string().optional(),
});

// POST /whatsapp/log — stub (member/aiConversation tables not in current schema)
router.post("/log", requireApiKey, async (req, res) => {
  const parsed = logSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  // Tables member and aIConversation do not exist in current schema
  res.status(201).json({ success: true, conversation: parsed.data });
});

// GET /whatsapp/members — stub
router.get("/members", requireApiKey, async (_req, res) => {
  res.json([]);
});

export default router;

