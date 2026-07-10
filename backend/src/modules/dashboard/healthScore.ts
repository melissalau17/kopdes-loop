import { prisma } from "../../config/supabase";

export interface HealthScoreResult {
  score: number;
  breakdown: {
    criticalStockCount: number;
    pendingRequestCount: number;
    failedTransactionCount: number;
    criticalStockPenalty: number;
    pendingRequestPenalty: number;
    failedTransactionPenalty: number;
  };
}

// Bobot penalti — ubah di satu tempat ini saja jika perlu kalibrasi ulang
const WEIGHTS = {
  criticalStock: 5,
  pendingRequest: 2,
  failedTransaction: 3,
};

export async function calculateHealthScore(): Promise<HealthScoreResult> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // Prisma tidak mendukung perbandingan antar-kolom langsung di `where`,
  // jadi hitung critical stock di JS setelah fetch semua produk.
  const [allProducts, pendingRequestCount, failedTransactionCount] = await Promise.all([
    prisma.product.findMany(),
    prisma.transaction.count({ where: { status: "PENDING" } }),
    prisma.transaction.count({
      where: { status: "FAILED", createdAt: { gte: sevenDaysAgo } },
    }),
  ]);
  const criticalStockCount = allProducts.filter((p) => p.stock <= p.minimumStock).length;

  const criticalStockPenalty = criticalStockCount * WEIGHTS.criticalStock;
  const pendingRequestPenalty = pendingRequestCount * WEIGHTS.pendingRequest;
  const failedTransactionPenalty = failedTransactionCount * WEIGHTS.failedTransaction;

  const score = Math.max(
    0,
    100 - criticalStockPenalty - pendingRequestPenalty - failedTransactionPenalty
  );

  return {
    score,
    breakdown: {
      criticalStockCount,
      pendingRequestCount,
      failedTransactionCount,
      criticalStockPenalty,
      pendingRequestPenalty,
      failedTransactionPenalty,
    },
  };
}

// Rekomendasi restock — sederhana: bandingkan stok terhadap rata-rata penjualan 7 hari terakhir
export async function recommendRestock() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const products = await prisma.product.findMany();

  const recommendations = [];

  for (const product of products) {
    const items = await prisma.transactionItem.findMany({
      where: {
        productId: product.id,
        transaction: { createdAt: { gte: sevenDaysAgo }, type: "SALE", status: "SUCCESS" },
      },
    });

    const totalSold = items.reduce((sum, i) => sum + i.quantity, 0);
    const avgPerDay = totalSold / 7;

    if (avgPerDay <= 0) continue;

    const daysUntilEmpty = product.stock / avgPerDay;

    if (daysUntilEmpty <= 5) {
      recommendations.push({
        productId: product.id,
        productName: product.name,
        stock: product.stock,
        avgPerDay: Math.round(avgPerDay * 10) / 10,
        daysUntilEmpty: Math.round(daysUntilEmpty * 10) / 10,
        confidence: Math.min(99, Math.round(60 + (5 - daysUntilEmpty) * 8)),
        reason: `Stok tinggal ${product.stock} ${product.unit}, rata-rata terjual ${Math.round(
          avgPerDay * 10
        ) / 10} per hari, diperkirakan habis dalam ${Math.round(daysUntilEmpty)} hari.`,
      });
    }
  }

  return recommendations.sort((a, b) => a.daysUntilEmpty - b.daysUntilEmpty);
}
