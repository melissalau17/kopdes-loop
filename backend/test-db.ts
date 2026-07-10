import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function test() {
  try {
    const koperasiRef = "KOP-001"; // or whatever
    console.log("Testing queries...");
    
    await prisma.anggotaKoperasi.count();
    console.log("Anggota - OK");

    await prisma.produkKoperasi.count();
    console.log("Produk - OK");

    await prisma.asetKoperasi.count();
    console.log("Aset - OK");

    await prisma.inventarisProduk.aggregate({ _sum: { stok: true } });
    console.log("Inventaris - OK");

    await prisma.transaksiPenjualan.count();
    console.log("Transaksi - OK");

    await prisma.simpananAnggota.aggregate({ _sum: { jumlahSimpanan: true } });
    console.log("Simpanan - OK");

    await prisma.modalKoperasi.aggregate({ _sum: { jumlah: true } });
    console.log("Modal - OK");

    console.log("All queries succeeded.");
  } catch (e: any) {
    console.error("Query failed:", e.message);
  } finally {
    await prisma.$disconnect();
  }
}

test();
