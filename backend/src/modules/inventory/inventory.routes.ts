import { Router, Response, NextFunction } from "express";
import { z } from "zod";
import { AuthedRequest, requireAuth } from "../../middlewares/auth.middleware";
import { recordBarangMasuk } from "./inventory.service";

const router = Router();

function requireAuthOrApiKey(req: AuthedRequest, res: Response, next: NextFunction) {
  const apiKey = req.headers["x-api-key"];
  if (apiKey && apiKey === process.env.WEBHOOK_SECRET) return next();
  return requireAuth(req, res, next);
}

const masukSchema = z.object({
  koperasiRef: z.string().optional(), // wajib kalau dipanggil Hermes, opsional kalau dashboard (diambil dari JWT)
  produkSampleId: z.string(),
  jumlahMasuk: z.number().positive(),
  hargaBeli: z.number().optional(),
  hargaJual: z.number().optional(),
  keterangan: z.string().optional(),
});

router.post("/masuk", requireAuthOrApiKey, async (req: AuthedRequest, res) => {
  const parsed = masukSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const koperasiRef = req.user?.koperasiRef ?? parsed.data.koperasiRef;
  if (!koperasiRef) return res.status(400).json({ error: "koperasiRef wajib diisi" });

  try {
    const result = await recordBarangMasuk({ ...parsed.data, koperasiRef });
    res.status(201).json(result);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
