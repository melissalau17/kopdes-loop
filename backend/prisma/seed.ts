// // Seeder untuk skema Hackathon 2026 (Koperasi)
// import prisma from "../src/config/prisma";

// async function main() {
//   console.log("🌱 Seeding Hackathon KopDesa...");
//   const koperasiRef = "KOP-001";

//   // Kita tidak usah referensi Koperasi aktif, cukup asumsikan Koperasi Wilayah sudah ada atau kita buat:
//   await prisma.referensiKoperasiWilayah.upsert({
//     where: { koperasiRef },
//     update: {},
//     create: { koperasiRef },
//   });

//   // 1. ANGGOTA
//   await prisma.anggotaKoperasi.createMany({
//     data: [
//       { anggotaRef: "ANG-01", koperasiRef, nama: "Pak Hadi", nik: "320101010101", tanggalTerdaftar: new Date("2023-01-10"), statusKeanggotaan: "AKTIF" },
//       { anggotaRef: "ANG-02", koperasiRef, nama: "Bu Siti", nik: "320101010102", tanggalTerdaftar: new Date("2023-02-15"), statusKeanggotaan: "AKTIF" },
//       { anggotaRef: "ANG-03", koperasiRef, nama: "Pak Bambang", nik: "320101010103", tanggalTerdaftar: new Date("2023-03-20"), statusKeanggotaan: "AKTIF" },
//     ],
//     skipDuplicates: true,
//   });

//   // 2. PRODUK
//   await prisma.produkKoperasi.createMany({
//     data: [
//       { produkSampleId: "PROD-01", koperasiRef, namaProduk: "Pupuk Organik", unit: "sak" },
//       { produkSampleId: "PROD-02", koperasiRef, namaProduk: "Bibit Cabai", unit: "pack" },
//       { produkSampleId: "PROD-03", koperasiRef, namaProduk: "Beras Premium", unit: "karung" },
//     ],
//     skipDuplicates: true,
//   });

//   // 3. INVENTARIS PRODUK
//   await prisma.inventarisProduk.createMany({
//     data: [
//       { inventarisRef: "INV-01", koperasiRef, produkSampleId: "PROD-01", namaProduk: "Pupuk Organik", stok: 45 },
//       { inventarisRef: "INV-02", koperasiRef, produkSampleId: "PROD-02", namaProduk: "Bibit Cabai", stok: 8 }, // Low stock!
//       { inventarisRef: "INV-03", koperasiRef, produkSampleId: "PROD-03", namaProduk: "Beras Premium", stok: 20 },
//     ],
//     skipDuplicates: true,
//   });

//   // 4. ASET KOPERASI
//   await prisma.asetKoperasi.createMany({
//     data: [
//       { asetRef: "AST-01", koperasiRef, namaAset: "Timbangan Digital", tipeAset: "Peralatan", status: "BAIK" },
//       { asetRef: "AST-02", koperasiRef, namaAset: "Mesin Kasir", tipeAset: "Peralatan", status: "BAIK" },
//     ],
//     skipDuplicates: true,
//   });

//   // 5. TRANSAKSI PENJUALAN
//   await prisma.transaksiPenjualan.createMany({
//     data: [
//       { transaksiSampleId: "TRX-001", koperasiRef, tanggalDibuat: new Date(), metodePembayaran: "CASH", totalPembayaran: 135000, statusTransaksi: "SELESAI", namaPelanggan: "Pak RT" },
//       { transaksiSampleId: "TRX-002", koperasiRef, tanggalDibuat: new Date(), metodePembayaran: "TRANSFER", totalPembayaran: 24000, statusTransaksi: "SELESAI", namaPelanggan: "Bu Rina" },
//       { transaksiSampleId: "TRX-003", koperasiRef, tanggalDibuat: new Date(Date.now() - 86400000 * 2), metodePembayaran: "CASH", totalPembayaran: 130000, statusTransaksi: "SELESAI", namaPelanggan: "Warga Desa" },
//     ],
//     skipDuplicates: true,
//   });

//   // 6. SIMPANAN ANGGOTA
//   await prisma.simpananAnggota.createMany({
//     data: [
//       { simpananRef: "SIMP-01", koperasiRef, anggotaRef: "ANG-01", jumlahSimpanan: 500000, status: "AKTIF" },
//       { simpananRef: "SIMP-02", koperasiRef, anggotaRef: "ANG-02", jumlahSimpanan: 500000, status: "AKTIF" },
//       { simpananRef: "SIMP-03", koperasiRef, anggotaRef: "ANG-01", jumlahSimpanan: 50000, status: "AKTIF" },
//     ],
//     skipDuplicates: true,
//   });

//   // 7. MODAL KOPERASI
//   await prisma.modalKoperasi.createMany({
//     data: [
//       { modalRef: "MODAL-01", koperasiRef, namaSumber: "Iuran Pokok Anggota", jumlah: 1500000, tanggalDiterima: new Date("2023-01-01") },
//       { modalRef: "MODAL-02", koperasiRef, namaSumber: "Hibah Pemerintah Desa", jumlah: 15000000, tanggalDiterima: new Date("2023-04-10") },
//     ],
//     skipDuplicates: true,
//   });

//   console.log("✅ Seeding selesai.");
// }

// main()
//   .catch((e) => {
//     console.error(e);
//     process.exit(1);
//   })
//   .finally(async () => {
//     // await prisma.$disconnect();
//   });
