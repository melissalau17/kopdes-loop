import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env"), override: true });

async function test() {
  const connectionString = process.env.DATABASE_URL;
  const pool = new Pool({ 
    connectionString,
    ssl: { rejectUnauthorized: false }
  });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const koperasiRef = "KOP-02AFA0134DB2"; // known valid koperasiRef
    console.log("Testing dashboard queries for:", koperasiRef);
    
    console.log("1. anggotaKoperasi...");
    await prisma.anggotaKoperasi.count({ where: { koperasiRef } });
    
    console.log("2. produkKoperasi...");
    await prisma.produkKoperasi.count({ where: { koperasiRef } });
    
    console.log("3. asetKoperasi...");
    await prisma.asetKoperasi.count({ where: { koperasiRef } });
    
    console.log("4. inventarisProduk...");
    await prisma.inventarisProduk.aggregate({ where: { koperasiRef }, _sum: { stok: true } });
    
    console.log("5. transaksiPenjualan...");
    await prisma.transaksiPenjualan.aggregate({ where: { koperasiRef }, _sum: { totalPembayaran: true } });
    
    console.log("6. simpananAnggota...");
    await prisma.simpananAnggota.aggregate({ where: { koperasiRef }, _sum: { jumlahSimpanan: true } });
    
    console.log("7. modalKoperasi...");
    await prisma.modalKoperasi.aggregate({ where: { koperasiRef }, _sum: { jumlah: true } });
    
    console.log("✅ ALL QUERIES SUCCEEDED!");
  } catch (err: any) {
    console.log("❌ FAILED:", err.message);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

test();
