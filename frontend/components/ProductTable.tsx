"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  minimumStock: number;
  unit: string;
}

export default function ProductTable({ products, onChanged }: { products: Product[]; onChanged: () => void }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function adjustStock(productId: string, delta: number) {
    setLoadingId(productId);
    try {
      await apiFetch("/inventory/update", {
        method: "POST",
        body: JSON.stringify({
          productId,
          delta,
          action: "MANUAL_UPDATE",
          source: "DASHBOARD",
          note: `Penyesuaian manual ${delta > 0 ? "+" : ""}${delta}`,
        }),
      });
      onChanged();
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "var(--color-border)" }}>
      <table className="w-full text-sm">
        <thead style={{ background: "var(--color-primary-light)" }}>
          <tr className="text-left">
            <th className="p-3">Produk</th>
            <th className="p-3">Kategori</th>
            <th className="p-3">Harga</th>
            <th className="p-3">Stok</th>
            <th className="p-3">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const isCritical = p.stock <= p.minimumStock;
            return (
              <tr key={p.id} className="border-t" style={{ borderColor: "var(--color-border)" }}>
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3 text-gray-500">{p.category}</td>
                <td className="p-3">Rp {p.price.toLocaleString("id-ID")}</td>
                <td className="p-3">
                  <span style={{ color: isCritical ? "var(--color-warn)" : "inherit", fontWeight: isCritical ? 600 : 400 }}>
                    {p.stock} {p.unit}
                  </span>
                  {isCritical && <span className="ml-1 text-xs">⚠️</span>}
                </td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <button
                      disabled={loadingId === p.id}
                      onClick={() => adjustStock(p.id, -1)}
                      className="w-8 h-8 rounded-full border disabled:opacity-50"
                      style={{ borderColor: "var(--color-border)" }}
                      aria-label={`Kurangi stok ${p.name}`}
                    >
                      −
                    </button>
                    <button
                      disabled={loadingId === p.id}
                      onClick={() => adjustStock(p.id, 1)}
                      className="w-8 h-8 rounded-full border disabled:opacity-50"
                      style={{ borderColor: "var(--color-border)" }}
                      aria-label={`Tambah stok ${p.name}`}
                    >
                      +
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
