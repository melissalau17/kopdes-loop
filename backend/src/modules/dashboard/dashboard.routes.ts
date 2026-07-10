import { Router } from "express";
import { requireAuth, AuthedRequest } from "../../middlewares/auth.middleware";
import { getSummary, getRecentTransactions, getLowStock, getRecentActivity } from "./dashboard.service";

const router = Router();

router.get("/", requireAuth, async (req: AuthedRequest, res) => {
  const koperasiRef = req.user!.koperasiRef;
  try {
    const [summary, recentTransactions, lowStock, recentActivity] = await Promise.all([
      getSummary(koperasiRef),
      getRecentTransactions(koperasiRef),
      getLowStock(koperasiRef),
      getRecentActivity(koperasiRef),
    ]);
    res.json({ ...summary, recentTransactions, lowStock, recentActivity });
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: "Gagal memuat dashboard" });
  }
});

export default router;
