import { Router } from "express";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;
import { calculateHealthScore, recommendRestock } from "./healthScore";

const router = Router();

// GET /dashboard — publik untuk dashboard & Hermes (read-only)
router.get("/", async (_req, res) => {
  try {
    const [health, recommendations, allProducts, recentActivity] = await Promise.all([
      calculateHealthScore(),
      recommendRestock(),
      prisma.inventarisProduk.findMany({ orderBy: { stok: "asc" } }),
      prisma.transaksiPenjualan.findMany({
        orderBy: { tanggalDibuat: "desc" },
        take: 10,
      }),
    ]);

    const criticalStock = allProducts.filter((p: any) => Number(p.stok || 0) <= 5);

    res.json({
      healthScore: health.score,
      healthBreakdown: health.breakdown,
      criticalStock: criticalStock.map((p: any) => ({
        id: p.inventarisRef,
        name: p.namaProduk,
        stock: p.stok,
        minimumStock: 5,
        unit: "pcs",
      })),
      recommendation: recommendations[0] ?? null,
      allRecommendations: recommendations,
      recentActivity: recentActivity.map((a: any) => ({
        id: a.transaksiSampleId,
        memberName: a.namaPelanggan ?? "Pelanggan",
        intent: "SALE",
        message: `Transaksi penjualan senilai ${a.totalPembayaran}`,
        response: a.statusTransaksi,
        createdAt: a.tanggalDibuat,
      })),
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ error: "Gagal memuat data dashboard" });
  }
});

export default router;
