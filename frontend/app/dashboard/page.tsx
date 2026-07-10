"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import AuthGuard from "@/components/AuthGuard";

interface DashboardData {
  koperasiRef: string;
  anggota: { total: number };
  produk: { total: number };
  aset: { total: number };
  inventaris: { totalStok: number };
  transaksiBulanIni: { jumlahTransaksi: number; totalPembayaran: number };
  simpanan: { total: number };
  modal: { total: number };
  lowStock: { inventarisRef: string; namaProduk: string | null; stok: number }[];
  recentActivity: {
    id: string;
    whatsapp: string;
    intent: string | null;
    message: string;
    response: string | null;
    createdAt: string;
  }[];
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border p-5" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-3xl font-bold" style={{ color: "var(--color-primary)" }}>{value}</p>
    </div>
  );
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
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <StatCard label="Total Anggota" value={data.anggota.total} />
            <StatCard label="Total Produk" value={data.produk.total} />
            <StatCard label="Total Aset" value={data.aset.total} />
            <StatCard label="Total Stok Gudang" value={data.inventaris.totalStok} />
            <StatCard
              label="Transaksi Bulan Ini"
              value={`${data.transaksiBulanIni.jumlahTransaksi} (${formatRupiah(data.transaksiBulanIni.totalPembayaran)})`}
            />
            <StatCard label="Total Simpanan Anggota" value={formatRupiah(data.simpanan.total)} />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl border p-5" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
              <p className="text-sm text-gray-500 mb-3">Stok Menipis</p>
              {data.lowStock.length === 0 ? (
                <p className="text-sm text-gray-400">Semua stok aman. 🎉</p>
              ) : (
                <ul className="space-y-2">
                  {data.lowStock.map((item) => (
                    <li key={item.inventarisRef} className="flex justify-between text-sm">
                      <span>{item.namaProduk ?? "Produk"}</span>
                      <span className="font-semibold" style={{ color: "var(--color-warn)" }}>{item.stok}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border p-5" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
              <p className="text-sm text-gray-500 mb-3">Aktivitas WhatsApp Terbaru</p>
              {data.recentActivity.length === 0 ? (
                <p className="text-sm text-gray-400">Belum ada percakapan tercatat.</p>
              ) : (
                <ul className="divide-y" style={{ borderColor: "var(--color-border)" }}>
                  {data.recentActivity.map((a) => (
                    <li key={a.id} className="py-2 text-sm">
                      <span className="font-medium">{a.whatsapp}</span>
                      <span className="text-gray-500"> — "{a.message}"</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </AuthGuard>
  );
}
