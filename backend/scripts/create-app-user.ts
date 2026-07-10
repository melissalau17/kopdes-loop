// Jalankan: npx tsx scripts/create-app-user.ts
// Ganti koperasiRef di bawah dengan salah satu koperasi_ref ASLI dari data
// profil_koperasi Anda (cek lewat Supabase Table Editor atau SQL Editor:
// SELECT koperasi_ref, nama_koperasi FROM profil_koperasi LIMIT 5;)

import { createAppUser } from "../src/modules/auth/auth.service";

async function main() {
  const user = await createAppUser({
    koperasiRef: "GANTI_DENGAN_KOPERASI_REF_ASLI",
    name: "Pak Hadi",
    email: "ketua@kopdesa.id",
    password: "password123",
  });
  console.log("✅ Akun dibuat:", user.email, "→ koperasi", user.koperasiRef);
}

main()
  .catch(console.error)
  .finally(() => process.exit());
