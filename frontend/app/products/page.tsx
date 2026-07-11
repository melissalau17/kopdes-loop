"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import AuthGuard from "@/components/AuthGuard";

interface Product {
  produkSampleId: string;
  namaProduk: string | null;
  unit: string | null;
  stok: number;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  function load() {
    apiFetch("/products")
      .then((res) => {
        if (res.success) {
          setProducts(res.data);
        } else if (Array.isArray(res)) {
          setProducts(res);
        } else {
          setProducts([]);
        }
      })
      .catch((e) => setError(e.message));
  }

  useEffect(load, []);

  async function addStock(produkSampleId: string) {
    setLoadingId(produkSampleId);
    try {
      await apiFetch("/inventory/masuk", {
        method: "POST",
        body: JSON.stringify({ produkSampleId, jumlahMasuk: 10, keterangan: "Penyesuaian manual +10" }),
      });
      load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <AuthGuard>
      <h1 className="text-2xl font-bold mb-1">Produk</h1>
      <p className="text-gray-500 mb-6">Katalog produk dan stok koperasi.</p>
      {error && <p style={{ color: "var(--color-warn)" }}>{error}</p>}

      <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "var(--color-border)" }}>
        <table className="w-full text-sm">
          <thead style={{ background: "var(--color-primary-light)" }}>
            <tr className="text-left">
              <th className="p-3">Produk</th>
              <th className="p-3">Unit</th>
              <th className="p-3">Stok</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.produkSampleId} className="border-t" style={{ borderColor: "var(--color-border)" }}>
                <td className="p-3 font-medium">{p.namaProduk ?? "—"}</td>
                <td className="p-3 text-gray-500">{p.unit ?? "-"}</td>
                <td className="p-3">{p.stok}</td>
                <td className="p-3">
                  <button
                    disabled={loadingId === p.produkSampleId}
                    onClick={() => addStock(p.produkSampleId)}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold disabled:opacity-50"
                    style={{ background: "var(--color-primary)", color: "white" }}
                  >
                    + 10 stok
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AuthGuard>
  );
}
