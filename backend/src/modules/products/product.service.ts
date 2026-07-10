import prisma from "../../config/prisma";

export async function listProducts(koperasiRef: string) {
  const [produk, inventaris] = await Promise.all([
    prisma.produkKoperasi.findMany({ where: { koperasiRef } }),
    prisma.inventarisProduk.findMany({ where: { koperasiRef } }),
  ]);

  const stokMap = new Map(inventaris.map((i) => [i.produkSampleId, i]));

  return produk.map((p) => {
    const inv = stokMap.get(p.produkSampleId);
    return {
      produkSampleId: p.produkSampleId,
      namaProduk: p.namaProduk,
      unit: p.unit,
      kodeBarcode: p.kodeBarcode,
      stok: inv?.stok ?? 0,
      inventarisRef: inv?.inventarisRef ?? null,
    };
  });
}
