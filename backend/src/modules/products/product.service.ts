// src/modules/produk/produk.service.ts
//
// PENTING: di schema asli, stok TIDAK disimpan di ProdukKoperasi.
// Stok ada di tabel terpisah InventarisProduk (relasi via produkSampleId).
// Jadi tiap ambil/ubah stok, kita query/tulis ke InventarisProduk.

import prismaClient from '../../config/prisma'
const prisma = prismaClient as any

interface CreateProductInput {
  produkSampleId?: string
  koperasiRef: string
  namaProduk?: string
  kodeBarcode?: string
  unit?: string
}

interface UpdateProductInput {
  namaProduk?: string
  kodeBarcode?: string
  unit?: string
}

export const produkService = {
  // Ambil semua produk milik satu koperasi, sekalian join info stok dari InventarisProduk
  async getAll(koperasiRef?: string) {
    return prisma.produkKoperasi.findMany({
      where: koperasiRef ? { koperasiRef } : undefined,
      orderBy: { dibuatPada: 'desc' },
      include: {
        inventarisProduks: true, // array, biasanya 1 baris inventaris per produk
      },
    })
  },

  // Produk dengan stok rendah/habis (butuh threshold manual karena
  // InventarisProduk tidak punya kolom minimumStock di schema asli)
  async getLowStock(threshold = 5, koperasiRef?: string) {
    const inventaris = await prisma.inventarisProduk.findMany({
      where: {
        koperasiRef: koperasiRef ?? undefined,
        stok: { lte: threshold },
      },
      include: { produkKoperasi: true },
      orderBy: { stok: 'asc' },
    })
    return inventaris
  },

  async getById(produkSampleId: string) {
    return prisma.produkKoperasi.findUnique({
      where: { produkSampleId },
      include: { inventarisProduks: true },
    })
  },

  async create(data: CreateProductInput) {
    if (!data.produkSampleId) {
      // Generate unique product ID if not provided (especially from WhatsApp)
      data.produkSampleId = `PROD-${Math.random().toString(36).substring(2, 10).toUpperCase()}`
    }
    return prisma.produkKoperasi.create({ data })
  },

  async update(produkSampleId: string, data: UpdateProductInput) {
    return prisma.produkKoperasi.update({
      where: { produkSampleId },
      data,
    })
  },

  // Update stok lewat InventarisProduk. Kalau baris inventaris belum ada
  // untuk produk ini, buat baru (upsert).
  async updateStock(produkSampleId: string, koperasiRef: string, newStock: number) {
    // Cari baris inventaris yang sudah ada untuk produk ini
    const existing = await prisma.inventarisProduk.findFirst({
      where: { produkSampleId },
    })

    if (existing) {
      return prisma.inventarisProduk.update({
        where: { inventarisRef: existing.inventarisRef },
        data: { stok: newStock },
      })
    }

    return prisma.inventarisProduk.create({
      data: {
        inventarisRef: `INV-${produkSampleId}-${Date.now()}`, // generate ref sederhana
        produkSampleId,
        koperasiRef,
        stok: newStock,
      },
    })
  },

  async remove(produkSampleId: string) {
    return prisma.produkKoperasi.delete({ where: { produkSampleId } })
  },
}