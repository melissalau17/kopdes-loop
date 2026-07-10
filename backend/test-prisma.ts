import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = "postgresql://hackathon_participant_2026:H4ck4thonK3men0P2026%40@34.101.155.200:5432/hackathon_2026?sslmode=require";

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function check() {
  try {
    const count = await prisma.anggotaKoperasi.count();
    console.log("SUCCESS! Connected to hackathon DB. Count:", count);
  } catch (err) {
    console.error("FAILED:", err);
  } finally {
    await prisma.$disconnect();
    pool.end();
  }
}
check();
