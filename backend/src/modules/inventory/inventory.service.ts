import prisma from "../../config/prisma";

// Restock — dipakai dashboard maupun Hermes (tool updateInventory / "tambah stok").
export async function recordBarangMasuk(params: {
  koperasiRef: string;
  produkSampleId: string;
  jumlahMasuk: number;
  hargaBeli?: number;
  hargaJual?: number;
  keterangan?: string;
}) {
  const { koperasiRef, produkSampleId, jumlahMasuk, hargaBeli, hargaJual, keterangan } = params;

  const produk = await prisma.produkKoperasi.findUnique({ where: { produkSampleId } });
  if (!produk) throw new Error("Produk tidak ditemukan");

  const barangMasukRef = `BM-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const existing = await prisma.inventarisProduk.findFirst({
    where: { koperasiRef, produkSampleId },
  });

  const [barangMasuk, inventaris] = await prisma.$transaction([
    prisma.barangMasukProduk.create({
      data: {
        barangMasukRef,
        produkSampleId,
        koperasiRef,
        namaProduk: produk.namaProduk,
        jumlahMasuk,
        hargaBeli,
        hargaJual,
        keterangan,
        status: "SELESAI",
        tanggalMasuk: new Date(),
      },
    }),
    existing
      ? prisma.inventarisProduk.update({
          where: { inventarisRef: existing.inventarisRef },
          data: { stok: { increment: jumlahMasuk } },
        })
      : prisma.inventarisProduk.create({
          data: {
            inventarisRef: `INV-${produkSampleId}-${Date.now()}`,
            produkSampleId,
            koperasiRef,
            namaProduk: produk.namaProduk,
            stok: jumlahMasuk,
          },
        }),
  ]);

  return { barangMasuk, stokSekarang: inventaris.stok };
}

export async function getInventarisByProduk(koperasiRef: string, produkSampleId: string) {
  return prisma.inventarisProduk.findFirst({ where: { koperasiRef, produkSampleId } });
}
