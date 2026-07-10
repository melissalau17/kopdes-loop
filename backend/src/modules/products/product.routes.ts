import { Router, Response, NextFunction } from "express";
import { AuthedRequest, requireAuth, requireApiKey } from "../../middlewares/auth.middleware";
import { listProducts } from "./product.service";

const router = Router();

// Dua pihak boleh baca daftar produk: dashboard pengurus (JWT) atau
// Hermes (API key + koperasiRef eksplisit di query, karena dia melayani
// banyak koperasi).
function requireAuthOrApiKey(req: AuthedRequest, res: Response, next: NextFunction) {
  const apiKey = req.headers["x-api-key"];
  if (apiKey && apiKey === process.env.WEBHOOK_SECRET) return next();
  return requireAuth(req, res, next);
}

router.get("/", requireAuthOrApiKey, async (req: AuthedRequest, res) => {
  const koperasiRef = req.user?.koperasiRef ?? (req.query.koperasiRef as string);
  if (!koperasiRef) return res.status(400).json({ error: "koperasiRef wajib diisi" });

  const products = await listProducts(koperasiRef);
  res.json(products);
});

export default router;
