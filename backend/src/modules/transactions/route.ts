import { Router } from "express";
import { z } from "zod";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;
import { requireAuth } from "../../middlewares/auth.middleware";
const requireAuthOrApiKey = requireAuth;

const router = Router();

const itemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
});

const transactionSchema = z.object({
  memberId: z.string().optional(),
  type: z.enum(["SALE", "RESTOCK"]).default("SALE"),
  source: z.enum(["DASHBOARD", "WHATSAPP"]).default("DASHBOARD"),
  items: z.array(itemSchema).min(1),
});

// GET /transactions — riwayat, dilindungi login pengurus
router.get("/", requireAuthOrApiKey, async (_req, res) => {
  const transactions = await prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { items: { include: { product: true } }, member: true },
  });
  res.json(transactions);
});

// POST /transactions
// Dashboard → Authorization: Bearer <jwt>
// Hermes    → x-api-key: <WEBHOOK_SECRET>
router.post("/", requireAuthOrApiKey, async (req, res) => {
  const parsed = transactionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { memberId, type, source, items } = parsed.data;

  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

  const missing = productIds.filter((id) => !products.find((p: any) => p.id === id));
  if (missing.length > 0) {
    return res.status(404).json({ error: `Produk tidak ditemukan: ${missing.join(", ")}` });
  }

  if (type === "SALE") {
    for (const item of items) {
      const product = products.find((p: any) => p.id === item.productId)!;
      if (product.stock < item.quantity) {
        return res
          .status(400)
          .json({ error: `Stok ${product.name} tidak cukup (tersedia ${product.stock})` });
      }
    }
  }

  const total = items.reduce((sum, item) => {
    const product = products.find((p: any) => p.id === item.productId)!;
    return sum + product.price * item.quantity;
  }, 0);

  const transaction = await prisma.transaction.create({
    data: {
      memberId,
      type,
      source,
      total,
      status: "SUCCESS",
      items: {
        create: items.map((item) => {
          const product = products.find((p: any) => p.id === item.productId)!;
          return { productId: item.productId, quantity: item.quantity, price: product.price };
        }),
      },
    },
    include: { items: true },
  });

  for (const item of items) {
    const product = products.find((p: any) => p.id === item.productId)!;
    const beforeStock = product.stock;
    const delta = type === "SALE" ? -item.quantity : item.quantity;
    const afterStock = Math.max(0, beforeStock + delta);

    await prisma.$transaction([
      prisma.product.update({ where: { id: product.id }, data: { stock: afterStock } }),
      prisma.inventoryLog.create({
        data: {
          productId: product.id,
          beforeStock,
          afterStock,
          action: type,
          source,
          note: `Transaksi ${transaction.id}`,
        },
      }),
    ]);
  }

  res.status(201).json(transaction);
});

export default router;
