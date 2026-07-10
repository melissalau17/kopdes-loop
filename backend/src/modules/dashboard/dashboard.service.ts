import prisma from "../../config/prisma";

const now = () => new Date();
const startOfMonth = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
};

// ── Ringkasan (sudah ada dari sebelumnya, tidak diubah) ──
export async function getSummary(koperasiRef: string) {
  const [
    anggotaCount,
    produkCount,
    asetCount,
    gudangStok,
    transaksiBulanIni,
    simpananAggregate,
    modalAggregate,
  ] = await Promise.all([
    prisma.anggotaKoperasi.count({ where: { koperasiRef } }),
    prisma.produkKoperasi.count({ where: { koperasiRef } }),
    prisma.asetKoperasi.count({ where: { koperasiRef } }),
    prisma.inventarisProduk.aggregate({ where: { koperasiRef }, _sum: { stok: true } }),
    prisma.transaksiPenjualan.aggregate({
      where: { koperasiRef, tanggalDibuat: { gte: startOfMonth() } },
      _sum: { totalPembayaran: true },
      _count: true,
    }),
    prisma.simpananAnggota.aggregate({ where: { koperasiRef }, _sum: { jumlahSimpanan: true } }),
    prisma.modalKoperasi.aggregate({ where: { koperasiRef }, _sum: { jumlah: true } }),
  ]);

  return {
    koperasiRef,
    anggota: { total: anggotaCount },
    produk: { total: produkCount },
    aset: { total: asetCount },
    inventaris: { totalStok: gudangStok._sum.stok ?? 0 },
    transaksiBulanIni: {
      jumlahTransaksi: transaksiBulanIni._count,
      totalPembayaran: transaksiBulanIni._sum.totalPembayaran ?? 0,
    },
    simpanan: { total: simpananAggregate._sum.jumlahSimpanan ?? 0 },
    modal: { total: modalAggregate._sum.jumlah ?? 0 },
  };
}

export function getRecentTransactions(koperasiRef: string, take = 10) {
  return prisma.transaksiPenjualan.findMany({
    where: { koperasiRef },
    orderBy: { tanggalDibuat: "desc" },
    take,
  });
}

// ── BARU: Stok menipis ──
// Catatan penting: tabel resmi `inventaris_produk` TIDAK punya kolom
// minimum_stock (beda dari skema demo lama). Threshold di bawah ini adalah
// keputusan bisnis kita sendiri, bukan dari data resmi — silakan diubah.
const LOW_STOCK_THRESHOLD = 10;

export async function getLowStock(koperasiRef: string) {
  const items = await prisma.inventarisProduk.findMany({
    where: { koperasiRef, stok: { lte: LOW_STOCK_THRESHOLD } },
    orderBy: { stok: "asc" },
    take: 10,
  });
  return items.map((i) => ({
    inventarisRef: i.inventarisRef,
    namaProduk: i.namaProduk,
    stok: i.stok,
  }));
}

// ── BARU: Aktivitas WhatsApp terbaru ──
// Diisi oleh endpoint /whatsapp/log yang dipanggil developer Hermes.
export function getRecentActivity(koperasiRef: string, take = 10) {
  return prisma.aiConversation.findMany({
    where: { koperasiRef },
    orderBy: { createdAt: "desc" },
    take,
  });
}
