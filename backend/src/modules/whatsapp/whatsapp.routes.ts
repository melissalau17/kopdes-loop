import { Router } from "express";
import { z } from "zod";
import { requireApiKey } from "../../middlewares/auth.middleware";

const router = Router();

const logSchema = z.object({
  koperasiRef: z.string(),
  whatsapp: z.string(),
  message: z.string(),
  response: z.string().optional(),
  anggotaRef: z.string().optional(),
  intent: z
    .enum(["CHECK_STOCK", "UPDATE_STOCK", "CREATE_TRANSACTION", "DAILY_SUMMARY", "RESTOCK_RECOMMENDATION"])
    .optional(),
  toolUsed: z.string().optional(),
});

// POST /whatsapp/log — stub (aiConversation table does not exist in shared DB)
// Returns the validated data as-is for the caller to confirm receipt.
router.post("/log", requireApiKey, async (req, res) => {
  const parsed = logSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  // aiConversation model does not exist in the shared hackathon DB schema.
  // We stub this to just acknowledge receipt so Hermes doesn't crash.
  res.status(201).json({ success: true, conversation: parsed.data });
});

export default router;
