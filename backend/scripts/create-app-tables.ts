// Jalankan: npx tsx scripts/create-app-tables.ts
// Membuat dua tabel tambahan (app_user, app_anggota_kontak) langsung di
// shared DB hackathon, tanpa perlu psql/Docker — pakai koneksi Prisma yang
// sudah ada (DATABASE_URL dari .env).

import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("Membuat app_user...");
    await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS app_user (
      id            TEXT PRIMARY KEY,
      email         TEXT UNIQUE NOT NULL,
      password      TEXT NOT NULL,
      name          TEXT NOT NULL,
      koperasi_ref  TEXT NOT NULL REFERENCES referensi_koperasi_wilayah(koperasi_ref),
      dibuat_pada   TIMESTAMP DEFAULT now()
    );
  `);

    console.log("Membuat app_anggota_kontak...");
    await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS app_anggota_kontak (
      anggota_ref   TEXT PRIMARY KEY REFERENCES anggota_koperasi(anggota_ref),
      whatsapp      TEXT UNIQUE,
      point         INTEGER DEFAULT 0,
      dibuat_pada   TIMESTAMP DEFAULT now()
    );
  `);

    console.log("✅ Selesai. Sekarang jalankan: npx prisma db pull && npx prisma generate");
}

main()
    .catch((e) => {
        console.error("❌ Gagal membuat tabel:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });