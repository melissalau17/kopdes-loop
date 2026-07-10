import prisma from "../../config/prisma";

interface Item {
  produkSampleId: string;
  jumlahKeluar: number;
  harga: number;
}

export async function createTransaksi(params: {
  koperasiRef: string;
  namaPelanggan?: string;
  metodePembayaran?: string;
  items: Item[];
}) {
  const { koperasiRef, namaPelanggan, metodePembayaran, items } = params;

  // Validasi stok cukup untuk semua item sebelum menulis apa pun
  const inventarisList = await prisma.inventarisProduk.findMany({
    where: { koperasiRef, produkSampleId: { in: items.map((i) => i.produkSampleId) } },
  });

  for (const item of items) {
    const inv = inventarisList.find((i) => i.produkSampleId === item.produkSampleId);
    const stokTersedia = inv?.stok ?? 0;
    if (Number(stokTersedia) < item.jumlahKeluar) {
      throw new Error(`Stok tidak cukup untuk produk ${item.produkSampleId} (tersedia ${stokTersedia})`);
    }
  }

  const totalPembayaran = items.reduce((sum, i) => sum + i.harga * i.jumlahKeluar, 0);
  const transaksiSampleId = `TRX-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const transaksi = await prisma.transaksiPenjualan.create({
    data: {
      transaksiSampleId,
      koperasiRef,
      namaPelanggan,
      metodePembayaran,
      totalPembayaran,
      statusTransaksi: "SELESAI",
      tanggalDibuat: new Date(),
    },
  });

  for (const item of items) {
    const produk = await prisma.produkKoperasi.findUnique({ where: { produkSampleId: item.produkSampleId } });
    const inv = inventarisList.find((i) => i.produkSampleId === item.produkSampleId);

    await prisma.$transaction([
      prisma.barangKeluarProduk.create({
        data: {
          // __row_id adalah kolom `integer` Postgres (32-bit, maks ~2.1 miliar).
          // Date.now() jauh melebihi itu, jadi pakai random int dalam batas aman.
          // Untuk volume transaksi hackathon, risiko tabrakan sangat kecil;
          // kalau nanti production-scale, ganti dengan sequence/autoincrement asli.
          rowId: Math.floor(Math.random() * 2_000_000_000),
          transaksiSampleId,
          produkSampleId: item.produkSampleId,
          koperasiRef,
          namaProduk: produk?.namaProduk,
          jumlahKeluar: item.jumlahKeluar,
          harga: item.harga,
          totalNilai: item.harga * item.jumlahKeluar,
          statusTransaksi: "SELESAI",
          tanggalKeluar: new Date(),
        },
      }),
      inv
        ? prisma.inventarisProduk.update({
            where: { inventarisRef: inv.inventarisRef },
            data: { stok: { decrement: item.jumlahKeluar } },
          })
        : prisma.inventarisProduk.create({
            data: {
              inventarisRef: `INV-${item.produkSampleId}-${Date.now()}`,
              produkSampleId: item.produkSampleId,
              koperasiRef,
              namaProduk: produk?.namaProduk,
              stok: 0, // sudah divalidasi cukup di atas; ini fallback saja
            },
          }),
    ]);
  }

  return transaksi;
}

export function listTransaksi(koperasiRef: string, take = 20) {
  return prisma.transaksiPenjualan.findMany({
    where: { koperasiRef },
    orderBy: { tanggalDibuat: "desc" },
    take,
  });
}
