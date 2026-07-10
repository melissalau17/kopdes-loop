import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

async function testConnection(url: string, useSslObj: boolean) {
  console.log(`\nTesting URL: ${url.replace(/%2AH4ck.*%40/, '***')}, with ssl object: ${useSslObj}`);
  
  const poolConfig: any = { connectionString: url };
  if (useSslObj) {
    poolConfig.ssl = { rejectUnauthorized: false };
  }
  
  const pool = new Pool(poolConfig);
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const count = await prisma.anggotaKoperasi.count();
    console.log("✅ SUCCESS! Count:", count);
  } catch (err: any) {
    console.log("❌ FAILED:", err.message.split('\n')[0]);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

async function runTests() {
  const base = "postgresql://hackathon_participant_2026:%2AH4ck4thonK3men0P2026%40@34.101.155.200:5432/hackathon_2026";
  
  await testConnection(base + "?sslmode=require", true);
  await testConnection(base, true);
  await testConnection(base + "?sslmode=no-verify", false);
  await testConnection(base + "?sslmode=prefer", true);
}

runTests();
