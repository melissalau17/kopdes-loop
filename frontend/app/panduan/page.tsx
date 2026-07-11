"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, MessageCircle, BarChart3, Package, Users, ShieldCheck, Zap } from "lucide-react";

export default function PanduanPage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      {/* ── HEADER ── */}
      <header className="bg-emerald-900 text-white pt-12 pb-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/login-bg.png')] bg-cover bg-center opacity-20 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-emerald-900"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-emerald-100 hover:text-white transition-colors text-sm font-medium mb-12">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
          </Link>
          
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/20 text-xs font-semibold tracking-wide uppercase text-emerald-50 mb-6">
              <BookOpen className="w-4 h-4" /> Panduan Resmi
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight text-white leading-tight">
              Pusat Panduan <br/> KopDesa Loop
            </h1>
            <p className="text-lg md:text-xl text-emerald-100/90 leading-relaxed font-medium">
              Pelajari cara mengoptimalkan pengelolaan koperasi Anda menggunakan sistem modern KopDesa Loop dan asisten cerdas Hermes AI.
            </p>
          </div>
        </div>
      </header>

      {/* ── CONTENT GRID ── */}
      <main className="container mx-auto px-6 -mt-10 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            
            <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">1. Dashboard Pengurus</h2>
              </div>
              <div className="space-y-4 text-slate-600 leading-relaxed">
                <p>
                  Dashboard utama adalah pusat kendali operasi Koperasi Anda. Di sini Anda dapat memantau indikator kinerja utama secara real-time.
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong className="text-slate-800">Ringkasan Statistik:</strong> Pantau total anggota, produk, aset, dan simpanan dari satu layar.</li>
                  <li><strong className="text-slate-800">Status Stok Produk:</strong> Dapatkan peringatan otomatis jika stok barang di gudang mulai menipis.</li>
                  <li><strong className="text-slate-800">Skor Kesehatan Koperasi:</strong> Metrik komprehensif yang dihitung menggunakan rasio likuiditas dan keaktifan anggota.</li>
                </ul>
              </div>
            </section>

            <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                  <Package className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">2. Manajemen Inventaris</h2>
              </div>
              <div className="space-y-4 text-slate-600 leading-relaxed">
                <p>
                  Seluruh barang masuk dan keluar akan tercatat secara akurat melalui integrasi sistem point-of-sale (POS) dan pendataan gudang.
                </p>
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mt-4">
                  <h4 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Best Practice
                  </h4>
                  <p className="text-sm">
                    Pastikan staf gudang selalu memperbarui stok tepat setelah barang fisik tiba untuk mencegah ketidaksesuaian data pada laporan akhir bulan.
                  </p>
                </div>
              </div>
            </section>

            <section className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl shadow-sm border border-emerald-100 p-8 md:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-md">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">3. Asisten Hermes (WhatsApp AI)</h2>
              </div>
              <div className="space-y-4 text-slate-700 leading-relaxed">
                <p>
                  KopDesa Loop dilengkapi dengan <strong>Hermes</strong>, asisten AI interaktif yang terhubung langsung melalui nomor WhatsApp resmi Koperasi. Hermes dapat membantu menjawab pertanyaan anggota hingga mengeksekusi operasional.
                </p>
                
                <h4 className="font-bold text-slate-900 mt-6 pt-4 border-t border-emerald-200/60">Daftar Perintah Populer:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  
                  <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1 block">Cek Stok</span>
                    <code className="text-slate-900 font-semibold text-sm">"Berapa sisa stok Beras Premium?"</code>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1 block">Catat Barang Masuk</span>
                    <code className="text-slate-900 font-semibold text-sm">"Catat barang masuk: 50 sak Pupuk Urea."</code>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1 block">Ringkasan Harian</span>
                    <code className="text-slate-900 font-semibold text-sm">"Minta laporan penjualan hari ini."</code>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1 block">Rekomendasi Restock</span>
                    <code className="text-slate-900 font-semibold text-sm">"Barang apa saja yang harus di restock minggu ini?"</code>
                  </div>

                </div>
              </div>
            </section>
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Quick Tips */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400" /> Tips Cepat
              </h3>
              <ul className="space-y-4 text-sm text-slate-300">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">1</div>
                  <p>Gunakan nomor WhatsApp resmi pengurus untuk mengakses Hermes agar verifikasi data berjalan otomatis.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">2</div>
                  <p>Selalu pantau indikator "Low Stock" di Dashboard agar tidak kehabisan barang krusial.</p>
                </li>
              </ul>
            </div>

            {/* Need Help */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-lg text-slate-900 mb-2">Butuh Bantuan Lebih?</h3>
              <p className="text-slate-500 text-sm mb-6">Tim dukungan KopDesa Loop siap membantu mengatasi kendala operasional Anda kapan saja.</p>
              
              <div className="space-y-3">
                <a href="#" className="flex items-center gap-3 w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-100 text-sm font-semibold text-slate-700">
                  <MessageCircle className="w-5 h-5 text-emerald-600" /> Hubungi CS (WhatsApp)
                </a>
                <a href="#" className="flex items-center gap-3 w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-100 text-sm font-semibold text-slate-700">
                  <Users className="w-5 h-5 text-blue-600" /> Komunitas Pengurus
                </a>
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
