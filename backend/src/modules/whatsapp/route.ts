import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/supabase";
import { requireApiKey } from "../../middlewares/auth.middleware";

const router = Router();

// ─────────────────────────────────────────────────────────────
// KONTRAK DENGAN n8n (arsitektur: WhatsApp → Evolution API → n8n → sini)
// ─────────────────────────────────────────────────────────────
// Backend ini TIDAK memanggil LLM dan TIDAK tahu apa itu "Hermes".
// n8n yang mengatur seluruh alur: menerima pesan dari Evolution API,
// memanggil OpenRouter untuk pemahaman bahasa + tool calling, lalu
// tool tersebut adalah endpoint-endpoint REST di backend ini:
//
//   GET  /products            → tool checkInventory()
//   POST /inventory/update    → tool updateInventory()
//   POST /transactions        → tool createTransaction()
//   GET  /dashboard           → tool generateSummary() / recommendRestock()
//
// Endpoint DI BAWAH INI dipanggil n8n sebagai langkah TERAKHIR di workflow,
// hanya untuk mencatat histori percakapan supaya tampil di dashboard
// "Aktivitas Terbaru". Autentikasi pakai WEBHOOK_SECRET (x-api-key),
// BUKAN JWT pengurus.
// ─────────────────────────────────────────────────────────────

const logSchema = z.object({
  whatsapp: z.string(), // format 62xxxxxxxxxx dari node Evolution API di n8n
  message: z.string(),
  response: z.string().optional(),
  intent: z
    .enum(["CHECK_STOCK", "UPDATE_STOCK", "CREATE_TRANSACTION", "DAILY_SUMMARY", "RESTOCK_RECOMMENDATION"])
    .optional(),
  toolUsed: z.string().optional(),
});

// POST /whatsapp/log
router.post("/log", requireApiKey, async (req, res) => {
  const parsed = logSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { whatsapp, message, response, intent, toolUsed } = parsed.data;

  const member = await prisma.member.upsert({
    where: { whatsapp },
    update: {},
    create: { name: `Anggota ${whatsapp.slice(-4)}`, whatsapp },
  });

  const conversation = await prisma.aIConversation.create({
    data: { memberId: member.id, message, response, intent, toolUsed },
  });

  res.status(201).json({ success: true, conversation });
});

// GET /whatsapp/members — supaya n8n/Hermes bisa mencocokkan nomor pengirim
// dengan nama anggota terdaftar sebelum menjawab
router.get("/members", requireApiKey, async (_req, res) => {
  const members = await prisma.member.findMany({
    select: { id: true, name: true, whatsapp: true, point: true },
  });
  res.json(members);
});

export default router;
