import { Router } from "express";
import { z } from "zod";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;
import { requireAuth } from "../../middlewares/auth.middleware";
const requireAuthOrApiKey = requireAuth;

const router = Router();

const updateSchema = z.object({
  productId: z.string(),
  delta: z.number().int(), // positif = tambah, negatif = kurangi
  action: z.enum(["RESTOCK", "SALE", "MANUAL_UPDATE", "AI_UPDATE"]).default("MANUAL_UPDATE"),
  source: z.enum(["DASHBOARD", "WHATSAPP"]).default("DASHBOARD"),
  note: z.string().optional(),
});

// POST /inventory/update
// Dashboard → header: Authorization: Bearer <jwt>
// Hermes    → header: x-api-key: <WEBHOOK_SECRET>
router.post("/update", requireAuthOrApiKey, async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { productId, delta, action, source, note } = parsed.data;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return res.status(404).json({ error: "Produk tidak ditemukan" });

  const beforeStock = product.stock;
  const afterStock = Math.max(0, beforeStock + delta);

  const [updatedProduct] = await prisma.$transaction([
    prisma.product.update({ where: { id: productId }, data: { stock: afterStock } }),
    prisma.inventoryLog.create({
      data: { productId, beforeStock, afterStock, action, source, note },
    }),
  ]);

  res.json({ success: true, product: updatedProduct, beforeStock, afterStock });
});

export default router;
