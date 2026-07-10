import { Router } from "express";
import { z } from "zod";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;
import { requireAuth } from "../../middlewares/auth.middleware";

const router = Router();

const productSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  price: z.number().positive(),
  stock: z.number().int().nonnegative().default(0),
  minimumStock: z.number().int().nonnegative().default(5),
  unit: z.string().default("pcs"),
});

// GET /products — publik untuk dashboard & Hermes (read-only, tidak sensitif)
router.get("/", async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: { name: "asc" } });
  res.json(products);
});

// POST /products — hanya pengurus login
router.post("/", requireAuth, async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const product = await prisma.product.create({ data: parsed.data });
  res.status(201).json(product);
});

// PUT /products/:id — hanya pengurus login
router.put("/:id", requireAuth, async (req, res) => {
  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: req.body,
  });
  res.json(product);
});

// DELETE /products/:id — hanya pengurus login
router.delete("/:id", requireAuth, async (req, res) => {
  await prisma.product.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
