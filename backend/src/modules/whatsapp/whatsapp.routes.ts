import { Router } from "express";
import { z } from "zod";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;
import { requireApiKey } from "../../middlewares/auth.middleware";

const router = Router();

const logSchema = z.object({
  koperasiRef: z.string(),
  whatsapp: z.string(),
  message: z.string(),
  response: z.string().optional(),
  anggotaRef: z.string().optional(), // opsional — lihat catatan di kontrak Hermes
  intent: z
    .enum(["CHECK_STOCK", "UPDATE_STOCK", "CREATE_TRANSACTION", "DAILY_SUMMARY", "RESTOCK_RECOMMENDATION"])
    .optional(),
  toolUsed: z.string().optional(),
});

router.post("/log", requireApiKey, async (req, res) => {
  const parsed = logSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const conversation = await prisma.aiConversation.create({ data: parsed.data });
  res.status(201).json({ success: true, conversation });
});

export default router;
