import { Router } from "express";
import { prisma } from "../../config/supabase";
import { calculateHealthScore, recommendRestock } from "./healthScore";

const router = Router();

// GET /dashboard — publik untuk dashboard & Hermes (read-only)
router.get("/", async (_req, res) => {
  try {
    const [health, recommendations, allProducts, recentActivity] = await Promise.all([
      calculateHealthScore(),
      recommendRestock(),
      prisma.product.findMany({ orderBy: { stock: "asc" } }),
      prisma.aIConversation.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { member: true },
      }),
    ]);

    const criticalStock = allProducts.filter((p) => p.stock <= p.minimumStock);

    res.json({
      healthScore: health.score,
      healthBreakdown: health.breakdown,
      criticalStock: criticalStock.map((p) => ({
        id: p.id,
        name: p.name,
        stock: p.stock,
        minimumStock: p.minimumStock,
        unit: p.unit,
      })),
      recommendation: recommendations[0] ?? null,
      allRecommendations: recommendations,
      recentActivity: recentActivity.map((a) => ({
        id: a.id,
        memberName: a.member?.name ?? "Anggota",
        intent: a.intent,
        message: a.message,
        response: a.response,
        createdAt: a.createdAt,
      })),
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ error: "Gagal memuat data dashboard" });
  }
});

export default router;
