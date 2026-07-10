import { Router } from "express";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;
import { calculateHealthScore, recommendRestock } from "./healthScore";

import { requireAuth, AuthedRequest } from "../../middlewares/auth.middleware";
import { getSummary, getLowStock, getRecentTransactions, getRecentActivity } from "./dashboard.service";

const router = Router();

// GET /dashboard — used by frontend dashboard
router.get("/", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const koperasiRef = req.user!.koperasiRef;

    const [summary, lowStock, recentTransactions, recentActivity] = await Promise.all([
      getSummary(koperasiRef),
      getLowStock(koperasiRef),
      getRecentTransactions(koperasiRef),
      getRecentActivity(koperasiRef),
    ]);

    res.json({
      ...summary,
      lowStock,
      recentTransactions,
      recentActivity,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ error: "Gagal memuat data dashboard" });
  }
});

export default router;
