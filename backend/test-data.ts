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
    const pengurus = await prisma.pengurusKoperasi.findFirst({
      where: { email: "ketua@kopdesa.id" }
    });
    console.log("Pengurus ketua@kopdesa.id:", pengurus);
    
    const randomKoperasi = await prisma.profilKoperasi.findFirst();
    console.log("Random koperasiRef:", randomKoperasi?.koperasiRef);

    const anggotaKop001 = await prisma.anggotaKoperasi.count({
      where: { koperasiRef: "KOP-001" }
    });
    console.log("Count of anggota for KOP-001:", anggotaKop001);

    if (randomKoperasi) {
      const anggotaRandom = await prisma.anggotaKoperasi.count({
        where: { koperasiRef: randomKoperasi.koperasiRef }
      });
      console.log(`Count of anggota for ${randomKoperasi.koperasiRef}:`, anggotaRandom);
    }
    
  } catch (err: any) {
    console.log("❌ FAILED:", err.message);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

test();
