"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import AuthGuard from "@/components/AuthGuard";
import HealthScoreCard from "@/components/HealthScoreCard";
import CriticalStockCard from "@/components/CriticalStockCard";
import RecommendationCard from "@/components/RecommendationCard";
import ActivityCard from "@/components/ActivityCard";

interface DashboardData {
  healthScore: number;
  healthBreakdown: {
    criticalStockCount: number;
    pendingRequestCount: number;
    failedTransactionCount: number;
  };
  criticalStock: { id: string; name: string; stock: number; minimumStock: number; unit: string }[];
  recommendation: {
    productName: string;
    stock: number;
    daysUntilEmpty: number;
    confidence: number;
    reason: string;
  } | null;
  recentActivity: {
    id: string;
    memberName: string;
    intent: string | null;
    message: string;
    response: string | null;
    createdAt: string;
  }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/dashboard")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <AuthGuard>
      <h1 className="text-2xl font-bold mb-1">Dashboard Koperasi</h1>
      <p className="text-gray-500 mb-6">Ringkasan kondisi koperasi hari ini.</p>

      {error && <p style={{ color: "var(--color-warn)" }}>{error}</p>}

      {!data && !error && <p className="text-gray-400">Memuat...</p>}

      {data && (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            <HealthScoreCard score={data.healthScore} breakdown={data.healthBreakdown} />
            <RecommendationCard recommendation={data.recommendation} />
            <CriticalStockCard items={data.criticalStock} />
            <ActivityCard activities={data.recentActivity} />
          </div>

          <div className="mt-6 rounded-2xl border p-5" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
            <p className="text-sm text-gray-500 mb-2">Tanya Hermes</p>
            <p className="text-sm text-gray-400 mb-3">
              Kirim pesan ke nomor WhatsApp koperasi Anda — tidak perlu buka aplikasi ini.
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              {["stok pupuk?", "tambah stok 50 sak", "ringkas aktivitas hari ini", "rekomendasi restock"].map(
                (prompt) => (
                  <span
                    key={prompt}
                    className="px-3 py-1.5 rounded-full"
                    style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}
                  >
                    {prompt}
                  </span>
                )
              )}
            </div>
          </div>
        </>
      )}
    </AuthGuard>
  );
}
