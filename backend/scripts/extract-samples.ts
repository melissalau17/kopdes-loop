/**
 * Extract 10 sample rows from every table in the database.
 * Usage: npx tsx scripts/extract-samples.ts
 */
import dotenv from "dotenv";
dotenv.config();

import prisma from "../src/config/prisma";
const db = prisma as any;

const TABLES = [
  "akunBankKoperasi",
  "anggotaKoperasi",
  "asetKoperasi",
  "barangKeluarProduk",
  "barangMasukProduk",
  "dokumenKoperasi",
  "geraiKoperasi",
  "inventarisProduk",
  "karyawanKoperasi",
  "kbliKoperasi",
  "modalKoperasi",
  "pengajuanDomain",
  "pengajuanKemitraan",
  "pengajuanPembiayaan",
  "pengajuanRekeningBank",
  "pengurusKoperasi",
  "produkKoperasi",
  "profilKoperasi",
  "ratKoperasi",
  "referensiDokumenKoperasi",
  "referensiGeraiKoperasi",
  "referensiKomoditasDesa",
  "referensiKoperasiWilayah",
  "referensiProfilDesa",
  "referensiWilayah",
  "simpananAnggota",
  "transaksiPenjualan",
];

async function main() {
  for (const table of TABLES) {
    console.log(`\n${"=".repeat(60)}`);
    console.log(`TABLE: ${table}`);
    console.log("=".repeat(60));

    try {
      const count = await db[table].count();
      console.log(`Total rows: ${count}`);

      const rows = await db[table].findMany({ take: 10 });

      if (rows.length === 0) {
        console.log("(empty table)");
        continue;
      }

      // Print field names
      const fields = Object.keys(rows[0]);
      console.log(`Fields: ${fields.join(", ")}`);

      // Print each row compactly
      for (let i = 0; i < rows.length; i++) {
        console.log(`\n--- Row ${i + 1} ---`);
        const row = rows[i];
        for (const key of fields) {
          const val = row[key];
          // Truncate long strings
          const display =
            typeof val === "string" && val.length > 80
              ? val.slice(0, 80) + "..."
              : val;
          console.log(`  ${key}: ${display}`);
        }
      }
    } catch (e: any) {
      console.log(`ERROR: ${e.message}`);
    }
  }

  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
