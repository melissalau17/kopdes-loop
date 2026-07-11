// Jalankan: npx tsx scripts/create-app-user.ts
// Prasyarat:
//   1. scripts/create-app-tables.ts sudah dijalankan (tabel app_user ada)
//   2. npx prisma db pull && npx prisma generate sudah dijalankan setelah itu
//      (supaya prisma.appUser dikenali TypeScript)

import "dotenv/config";
import prismaClient from "../src/config/prisma";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";

const prisma = prismaClient as any;

async function main() {
  // Fetch ONE existing koperasi to tie our new appUser to
  let wilayah = await prisma.referensiKoperasiWilayah.findFirst();

  if (!wilayah) {
    console.log("⚠️ Database kosong. Membuat data referensi koperasi dummy...");
    
    // Create dummy referensi wilayah first to satisfy FK constraint
    const dummyKodeWilayah = "32.01.01.2001";
    await prisma.referensiWilayah.upsert({
      where: { kodeWilayah: dummyKodeWilayah },
      update: {},
      create: {
        kodeWilayah: dummyKodeWilayah,
        kabKota: "Kabupaten Demo",
        desaKelurahan: "Desa Demo",
      }
    });

    const dummyRef = "KOP-DEMO-" + randomUUID().substring(0, 8);
    wilayah = await prisma.referensiKoperasiWilayah.create({
      data: {
        koperasiRef: dummyRef,
        kodeWilayah: dummyKodeWilayah, 
      }
    });
  }

  const koperasiRef = wilayah.koperasiRef;
  const email = "ketua@kopdesa.id";
  const password = await bcrypt.hash("password123", 10);

  const user = await prisma.appUser.create({
    data: {
      id: randomUUID(),
      koperasiRef,
      name: "Pak Hadi",
      email,
      password,
    },
  });

  console.log("✅ Akun dibuat:");
  console.log("   Email   :", user.email);
  console.log("   Password: password123");
  console.log("   Koperasi:", user.koperasiRef);
}

main()
  .catch((e) => {
    console.error("❌ Gagal membuat akun:", e.message ?? e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });