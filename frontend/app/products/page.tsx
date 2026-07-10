"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import AuthGuard from "@/components/AuthGuard";
import ProductTable from "@/components/ProductTable";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  minimumStock: number;
  unit: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");

  function load() {
    apiFetch("/products")
      .then(setProducts)
      .catch((e) => setError(e.message));
  }

  useEffect(load, []);

  return (
    <AuthGuard>
      <h1 className="text-2xl font-bold mb-1">Produk</h1>
      <p className="text-gray-500 mb-6">Kelola daftar barang dan stok koperasi.</p>
      {error && <p style={{ color: "var(--color-warn)" }}>{error}</p>}
      <ProductTable products={products} onChanged={load} />
    </AuthGuard>
  );
}
