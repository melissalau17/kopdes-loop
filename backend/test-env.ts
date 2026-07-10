import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env"), override: true });

async function test() {
  const connectionString = process.env.DATABASE_URL;
  console.log("URL:", connectionString ? connectionString.replace(/:[^:@]*@/, ":***@") : "UNDEFINED");
  console.log("Raw URL:", connectionString);
  
  const pool = new Pool({ 
    connectionString,
    ssl: { rejectUnauthorized: false }
  });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const count = await prisma.anggotaKoperasi.count();
    console.log("✅ SUCCESS! Count:", count);
  } catch (err: any) {
    console.log("❌ FAILED:", err.message);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

test();
