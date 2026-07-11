"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, clearToken, isLoggedIn } from "@/lib/api";

/* ═══════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════ */
interface DashboardData {
  koperasiRef: string;
  anggota: { total: number };
  produk: { total: number };
  aset: { total: number };
  inventaris: { totalStok: number };
  transaksiBulanIni: { jumlahTransaksi: number; totalPembayaran: number };
  simpanan: { total: number };
  modal: { total: number };
  lowStock: { inventarisRef: string; namaProduk: string | null; stok: number }[];
  recentTransactions: {
    transaksiSampleId: string;
    namaPelanggan?: string | null;
    totalPembayaran?: number | null;
    statusTransaksi?: string | null;
    tanggalDibuat?: string | null;
    metodePembayaran?: string | null;
  }[];
  recentActivity: any[];
}

/* ═══════════════════════════════════════════════════
   ICONS (inline SVGs)
   ═══════════════════════════════════════════════════ */
const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const Icons = {
  dashboard: <Icon d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  users: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  package: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" /><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  cart: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  ),
  wallet: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" />
    </svg>
  ),
  heart: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  ),
  warehouse: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z" /><path d="M6 18h12" /><path d="M6 14h12" />
    </svg>
  ),
  asset: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  logout: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  menu: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  alertTriangle: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
};

/* ═══════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════ */
function formatRupiah(n: number | null | undefined) {
  if (n == null) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n));
}

function formatDate(s: string | null | undefined) {
  if (!s) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(s));
  } catch {
    return "-";
  }
}

function getStatusBadge(status: string | null | undefined) {
  const s = (status || "").toUpperCase();
  if (s.includes("SUCCESS") || s.includes("LUNAS") || s.includes("SELESAI"))
    return "badge badge-success";
  if (s.includes("PENDING") || s.includes("MENUNGGU"))
    return "badge badge-warn";
  if (s.includes("FAIL") || s.includes("GAGAL") || s.includes("BATAL"))
    return "badge badge-danger";
  return "badge badge-info";
}

/* ═══════════════════════════════════════════════════
   HEALTH GAUGE COMPONENT
   ═══════════════════════════════════════════════════ */
function HealthGauge({ score }: { score: number }) {
  const r = 58;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score));
  const offset = circ - (pct / 100) * circ;
  const color = pct >= 80 ? "var(--color-success)" : pct >= 50 ? "var(--color-warn)" : "var(--color-danger)";

  return (
    <div className="health-gauge">
      <svg width="140" height="140">
        <circle className="health-gauge-track" cx="70" cy="70" r={r} />
        <circle
          className="health-gauge-fill"
          cx="70"
          cy="70"
          r={r}
          stroke={color}
          strokeDasharray={`${circ - offset} ${offset}`}
        />
      </svg>
      <div className="health-gauge-value">
        <div style={{ fontSize: "2rem", fontWeight: 800, color, lineHeight: 1 }}>{Math.round(pct)}</div>
        <div style={{ fontSize: "0.6875rem", color: "var(--color-ink-muted)", fontWeight: 600, marginTop: 2 }}>
          / 100
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   STAT CARD COMPONENT
   ═══════════════════════════════════════════════════ */
function StatCard({
  icon,
  label,
  value,
  subtext,
  color = "var(--color-primary)",
  delay = 0,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subtext?: string;
  color?: string;
  delay?: number;
}) {
  return (
    <div className="stat-card animate-fade-in-up" style={{ animationDelay: `${delay}ms` }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-ink-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
            {label}
          </p>
          <p style={{ fontSize: "1.75rem", fontWeight: 800, color, lineHeight: 1 }}>{value}</p>
          {subtext && (
            <p style={{ fontSize: "0.75rem", color: "var(--color-ink-muted)", marginTop: "0.375rem" }}>
              {subtext}
            </p>
          )}
        </div>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: `${color}12`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color,
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   SKELETON LOADER
   ═══════════════════════════════════════════════════ */
function DashboardSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem" }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 100, borderRadius: "var(--radius-lg)" }} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <div className="skeleton" style={{ height: 300, borderRadius: "var(--radius-lg)" }} />
        <div className="skeleton" style={{ height: 300, borderRadius: "var(--radius-lg)" }} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN DASHBOARD PAGE
   ═══════════════════════════════════════════════════ */
export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login");
      return;
    }
    apiFetch("/dashboard")
      .then(setData)
      .catch((e) => setError(e.message));
  }, [router]);

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  // Calculate a simple health score from the data
  const healthScore = data
    ? Math.max(
        0,
        100 -
          data.lowStock.length * 5 -
          (data.transaksiBulanIni.jumlahTransaksi === 0 ? 10 : 0)
      )
    : 0;

  const sidebarItems = [
    { key: "overview", label: "Ringkasan", icon: Icons.dashboard },
    { key: "transaksi", label: "Transaksi", icon: Icons.cart },
    { key: "inventaris", label: "Inventaris", icon: Icons.package },
  ];

  return (
    <div className="app-layout">
      {/* ── SIDEBAR ── */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">KD</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--color-ink)" }}>
              KopDesa Loop
            </div>
            <div style={{ fontSize: "0.6875rem", color: "var(--color-ink-muted)" }}>
              Sistem Koperasi Digital
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div
            style={{
              fontSize: "0.6875rem",
              fontWeight: 600,
              color: "var(--color-ink-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              padding: "0.5rem 0.75rem",
              marginBottom: "0.25rem",
            }}
          >
            Menu Utama
          </div>
          {sidebarItems.map((item) => (
            <button
              key={item.key}
              className={`sidebar-link ${activeTab === item.key ? "active" : ""}`}
              onClick={() => {
                setActiveTab(item.key);
                setSidebarOpen(false);
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}

          <div
            style={{
              fontSize: "0.6875rem",
              fontWeight: 600,
              color: "var(--color-ink-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              padding: "0.5rem 0.75rem",
              marginTop: "1rem",
              marginBottom: "0.25rem",
            }}
          >
            Lainnya
          </div>
          <Link href="/" className="sidebar-link">
            {Icons.dashboard}
            Beranda
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-link" onClick={handleLogout} style={{ color: "var(--color-danger)" }}>
            {Icons.logout}
            Keluar
          </button>
        </div>
      </aside>

      {/* ── OVERLAY for mobile ── */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.3)",
            zIndex: 35,
          }}
        />
      )}

      {/* ── MAIN CONTENT ── */}
      <div className="main-content">
        {/* Header */}
        <header className="main-header">
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--color-ink)",
                display: "none",
              }}
              className="mobile-menu-btn"
            >
              {Icons.menu}
            </button>
            <div>
              <h1 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-ink)" }}>
                {activeTab === "overview" && "Dashboard Koperasi"}
                {activeTab === "transaksi" && "Riwayat Transaksi"}
                {activeTab === "inventaris" && "Inventaris & Stok"}
              </h1>
              <p style={{ fontSize: "0.75rem", color: "var(--color-ink-muted)" }}>
                {data ? `Koperasi: ${data.koperasiRef}` : "Memuat..."}
              </p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "var(--color-primary-light)",
                color: "var(--color-primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.8125rem",
              }}
            >
              PH
            </div>
          </div>
        </header>

        {/* Body */}
        <div className="main-body">
          {error && (
            <div
              style={{
                padding: "1rem 1.25rem",
                background: "var(--color-danger-light)",
                color: "var(--color-danger)",
                borderRadius: "var(--radius-md)",
                fontSize: "0.875rem",
                fontWeight: 500,
                marginBottom: "1.5rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              {Icons.alertTriangle}
              Gagal memuat dashboard: {error}
            </div>
          )}

          {!data && !error && <DashboardSkeleton />}

          {data && activeTab === "overview" && (
            <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              
              {/* WhatsApp AI Banner */}
              <div 
                className="animate-fade-in-up" 
                style={{ 
                  background: "linear-gradient(135deg, #25D366, #128C7E)",
                  borderRadius: "var(--radius-lg)",
                  padding: "1.5rem 2rem",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "1rem",
                  boxShadow: "0 10px 25px -5px rgba(37, 211, 102, 0.3)"
                }}
              >
                <div>
                  <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                    </svg>
                    WhatsApp AI Asisten Aktif!
                  </h2>
                  <p style={{ opacity: 0.9, fontSize: "0.875rem", maxWidth: 500, lineHeight: 1.5 }}>
                    KopDesa Loop kini terhubung dengan Hermes AI. Kelola inventaris, catat transaksi, dan dapatkan laporan harian langsung dari WhatsApp Anda tanpa membuka aplikasi.
                  </p>
                </div>
                <Link
                  href="/panduan"
                  style={{ 
                    background: "white", 
                    color: "#128C7E", 
                    textDecoration: "none",
                    padding: "0.625rem 1.25rem", 
                    borderRadius: 9999,
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                    display: "inline-block"
                  }}
                >
                  Lihat Panduan
                </Link>
              </div>

              {/* Stat cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: "1rem",
                }}
              >
                <StatCard icon={Icons.users} label="Total Anggota" value={data.anggota.total} color="var(--color-primary)" delay={0} />
                <StatCard icon={Icons.package} label="Total Produk" value={data.produk.total} color="var(--color-info)" delay={50} />
                <StatCard icon={Icons.asset} label="Total Aset" value={data.aset.total} color="var(--color-accent)" delay={100} />
                <StatCard icon={Icons.warehouse} label="Stok Gudang" value={data.inventaris.totalStok} color="var(--color-success)" delay={150} />
                <StatCard
                  icon={Icons.cart}
                  label="Transaksi Bulan Ini"
                  value={data.transaksiBulanIni.jumlahTransaksi}
                  subtext={formatRupiah(data.transaksiBulanIni.totalPembayaran)}
                  color="var(--color-warn)"
                  delay={200}
                />
                <StatCard icon={Icons.wallet} label="Total Simpanan" value={formatRupiah(data.simpanan.total)} color="#7C3AED" delay={250} />
              </div>

              {/* Health + Low Stock row */}
              <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: "1rem" }}>
                {/* Health score */}
                <div className="card animate-fade-in-up delay-300" style={{ padding: "1.5rem" }}>
                  <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-ink-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1.25rem" }}>
                    Kesehatan Koperasi
                  </p>
                  <HealthGauge score={healthScore} />
                  <p
                    style={{
                      textAlign: "center",
                      fontSize: "0.8125rem",
                      color: "var(--color-ink-secondary)",
                      marginTop: "1rem",
                      lineHeight: 1.5,
                    }}
                  >
                    {healthScore >= 80
                      ? "Koperasi dalam kondisi sangat baik! ✨"
                      : healthScore >= 50
                        ? "Perlu perhatian pada beberapa aspek."
                        : "Perlu tindakan segera."}
                  </p>
                </div>

                {/* Low stock alerts */}
                <div className="card animate-fade-in-up delay-400" style={{ padding: "1.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                    <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-ink-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      ⚠️ Stok Menipis
                    </p>
                    <span className="badge badge-warn">{data.lowStock.length} Item</span>
                  </div>
                  {data.lowStock.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "2rem 0", color: "var(--color-ink-muted)" }}>
                      <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🎉</div>
                      <p style={{ fontSize: "0.875rem" }}>Semua stok dalam kondisi aman!</p>
                    </div>
                  ) : (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Produk</th>
                          <th style={{ textAlign: "right" }}>Stok</th>
                          <th style={{ textAlign: "right" }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.lowStock.map((item) => (
                          <tr key={item.inventarisRef}>
                            <td style={{ fontWeight: 500 }}>{item.namaProduk ?? "Produk"}</td>
                            <td style={{ textAlign: "right", fontWeight: 700, color: "var(--color-danger)" }}>
                              {Number(item.stok)}
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <span className={Number(item.stok) <= 3 ? "badge badge-danger" : "badge badge-warn"}>
                                {Number(item.stok) <= 3 ? "Kritis" : "Rendah"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="card animate-fade-in-up delay-500" style={{ padding: "1.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                  <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-ink-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Transaksi Terbaru
                  </p>
                  <button className="btn-ghost" onClick={() => setActiveTab("transaksi")}>
                    Lihat Semua →
                  </button>
                </div>
                {data.recentTransactions.length === 0 ? (
                  <p style={{ textAlign: "center", padding: "2rem", color: "var(--color-ink-muted)", fontSize: "0.875rem" }}>
                    Belum ada transaksi tercatat.
                  </p>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Pelanggan</th>
                        <th>Tanggal</th>
                        <th>Metode</th>
                        <th style={{ textAlign: "right" }}>Total</th>
                        <th style={{ textAlign: "right" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentTransactions.slice(0, 8).map((tx) => (
                        <tr key={tx.transaksiSampleId}>
                          <td style={{ fontFamily: "monospace", fontSize: "0.75rem", color: "var(--color-ink-muted)" }}>
                            {tx.transaksiSampleId.slice(0, 8)}…
                          </td>
                          <td style={{ fontWeight: 500 }}>{tx.namaPelanggan || "—"}</td>
                          <td>{formatDate(tx.tanggalDibuat)}</td>
                          <td>
                            <span className="badge badge-info">{tx.metodePembayaran || "—"}</span>
                          </td>
                          <td style={{ textAlign: "right", fontWeight: 600 }}>
                            {formatRupiah(tx.totalPembayaran)}
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <span className={getStatusBadge(tx.statusTransaksi)}>
                              {tx.statusTransaksi || "—"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TRANSAKSI TAB */}
          {data && activeTab === "transaksi" && (
            <div className="animate-fade-in">
              <div className="card" style={{ padding: "1.5rem" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-ink)", marginBottom: "1rem" }}>
                  Semua Transaksi Penjualan
                </p>
                {data.recentTransactions.length === 0 ? (
                  <p style={{ textAlign: "center", padding: "3rem", color: "var(--color-ink-muted)" }}>
                    Belum ada data transaksi.
                  </p>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID Transaksi</th>
                        <th>Pelanggan</th>
                        <th>Tanggal</th>
                        <th>Metode Bayar</th>
                        <th style={{ textAlign: "right" }}>Total</th>
                        <th style={{ textAlign: "right" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentTransactions.map((tx) => (
                        <tr key={tx.transaksiSampleId}>
                          <td style={{ fontFamily: "monospace", fontSize: "0.8125rem" }}>
                            {tx.transaksiSampleId.slice(0, 12)}…
                          </td>
                          <td style={{ fontWeight: 500 }}>{tx.namaPelanggan || "—"}</td>
                          <td>{formatDate(tx.tanggalDibuat)}</td>
                          <td>
                            <span className="badge badge-info">{tx.metodePembayaran || "—"}</span>
                          </td>
                          <td style={{ textAlign: "right", fontWeight: 600 }}>
                            {formatRupiah(tx.totalPembayaran)}
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <span className={getStatusBadge(tx.statusTransaksi)}>
                              {tx.statusTransaksi || "—"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* INVENTARIS TAB */}
          {data && activeTab === "inventaris" && (
            <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem" }}>
                <StatCard icon={Icons.warehouse} label="Total Stok" value={data.inventaris.totalStok} color="var(--color-primary)" />
                <StatCard icon={Icons.package} label="Jenis Produk" value={data.produk.total} color="var(--color-info)" delay={50} />
                <StatCard
                  icon={Icons.alertTriangle}
                  label="Stok Menipis"
                  value={data.lowStock.length}
                  color="var(--color-danger)"
                  delay={100}
                />
              </div>

              <div className="card" style={{ padding: "1.5rem" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-ink)", marginBottom: "1rem" }}>
                  Daftar Stok Menipis
                </p>
                {data.lowStock.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "3rem", color: "var(--color-ink-muted)" }}>
                    <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>✅</div>
                    <p>Semua stok dalam kondisi aman.</p>
                  </div>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Nama Produk</th>
                        <th style={{ textAlign: "right" }}>Sisa Stok</th>
                        <th style={{ textAlign: "right" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.lowStock.map((item, i) => (
                        <tr key={item.inventarisRef}>
                          <td style={{ color: "var(--color-ink-muted)" }}>{i + 1}</td>
                          <td style={{ fontWeight: 500 }}>{item.namaProduk ?? "Produk"}</td>
                          <td style={{ textAlign: "right", fontWeight: 700, color: "var(--color-danger)" }}>
                            {Number(item.stok)}
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <span className={Number(item.stok) <= 3 ? "badge badge-danger" : "badge badge-warn"}>
                              {Number(item.stok) <= 3 ? "Kritis" : "Rendah"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          .mobile-menu-btn {
            display: block !important;
          }
        }
        @media (max-width: 900px) {
          div[style*="gridTemplateColumns: 340px 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
