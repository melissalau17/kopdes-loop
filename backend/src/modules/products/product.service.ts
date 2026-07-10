// src/modules/produk/produk.service.ts
//
// PENTING: di schema asli, stok TIDAK disimpan di ProdukKoperasi.
// Stok ada di tabel terpisah InventarisProduk (relasi via produkSampleId).
// Jadi tiap ambil/ubah stok, kita query/tulis ke InventarisProduk.

import prismaClient from '../../config/prisma'
const prisma = prismaClient as any;

interface CreateProductInput {
  produkSampleId: string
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
    return prisma.productKoperasi.findMany({
      where: koperasiRef ? { koperasiRef } : undefined,
      orderBy: { dibuatPada: 'desc' },
      include: {
        inventoryProducts: true, // array, biasanya 1 baris inventaris per produk
      },
    })
  },

  // Product dengan stok rendah/habis (butuh threshold manual karena
  // InventarisProduct tidak punya kolom minimumStock di schema asli)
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

  async getById(productSampleId: string) {
    return prisma.productKoperasi.findUnique({
      where: { productSampleId },
      include: { inventoryProducts: true },
    })
  },

  async create(data: CreateProductInput) {
    return prisma.productKoperasi.create({ data })
  },

  async update(productSampleId: string, data: UpdateProductInput) {
    return prisma.productKoperasi.update({
      where: { productSampleId },
      data,
    })
  },

  // Update stok lewat InventarisProduct. Kalau baris inventaris belum ada
  // untuk product ini, buat baru (upsert).
  async updateStock(productSampleId: string, koperasiRef: string, newStock: number) {
    // Cari baris inventaris yang sudah ada untuk product ini
    const existing = await prisma.inventarisProduct.findFirst({
      where: { productSampleId },
    })

    if (existing) {
      return prisma.inventarisProduct.update({
        where: { inventarisRef: existing.inventarisRef },
        data: { stok: newStock },
      })
    }

    return prisma.inventarisProduct.create({
      data: {
        inventarisRef: `INV-${productSampleId}-${Date.now()}`, // generate ref sederhana
        productSampleId,
        koperasiRef,
        stok: newStock,
      },
    })
  },

  async remove(productSampleId: string) {
    return prisma.productKoperasi.delete({ where: { productSampleId } })
  },
}