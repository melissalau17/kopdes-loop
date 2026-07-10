import { Router, Response, NextFunction } from "express";
import { z } from "zod";
import { AuthedRequest, requireAuth } from "../../middlewares/auth.middleware";
import { createTransaksi, listTransaksi } from "./transactions.service";

const router = Router();

function requireAuthOrApiKey(req: AuthedRequest, res: Response, next: NextFunction) {
  const apiKey = req.headers["x-api-key"];
  if (apiKey && apiKey === process.env.WEBHOOK_SECRET) return next();
  return requireAuth(req, res, next);
}

const itemSchema = z.object({
  produkSampleId: z.string(),
  jumlahKeluar: z.number().positive(),
  harga: z.number().nonnegative(),
});

const transaksiSchema = z.object({
  koperasiRef: z.string().optional(),
  namaPelanggan: z.string().optional(),
  metodePembayaran: z.string().optional(),
  items: z.array(itemSchema).min(1),
});

router.get("/", requireAuth, async (req: AuthedRequest, res) => {
  const transaksi = await listTransaksi(req.user!.koperasiRef);
  res.json(transaksi);
});

router.post("/", requireAuthOrApiKey, async (req: AuthedRequest, res) => {
  const parsed = transaksiSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const koperasiRef = req.user?.koperasiRef ?? parsed.data.koperasiRef;
  if (!koperasiRef) return res.status(400).json({ error: "koperasiRef wajib diisi" });

  try {
    const transaksi = await createTransaksi({ ...parsed.data, koperasiRef });
    res.status(201).json(transaksi);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
