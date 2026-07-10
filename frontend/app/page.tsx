"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isLoggedIn } from "@/lib/api";

/* ── SVG Icons (inline) ── */
const IconShield = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
);
const IconChat = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
);
const IconBarChart = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
);
const IconUsers = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
);
const IconArrowRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
);

const features = [
  {
    icon: <IconBarChart />,
    title: "Dashboard Real-Time",
    desc: "Pantau kondisi koperasi secara langsung — stok, transaksi, keuangan, dan kesehatan koperasi dalam satu tampilan.",
  },
  {
    icon: <IconChat />,
    title: "Integrasi WhatsApp AI",
    desc: "Kelola koperasi langsung dari WhatsApp dengan bantuan Hermes AI — cek stok, catat transaksi, dan terima rekomendasi.",
  },
  {
    icon: <IconUsers />,
    title: "Manajemen Anggota",
    desc: "Kelola data anggota, simpanan, dan profil koperasi secara terpusat dan mudah diakses.",
  },
  {
    icon: <IconShield />,
    title: "Aman & Terpercaya",
    desc: "Data terenkripsi, autentikasi aman, dan sepenuhnya mematuhi standar pengelolaan koperasi pemerintah.",
  },
];

const stats = [
  { value: "500+", label: "Koperasi Terdaftar" },
  { value: "10.000+", label: "Anggota Terlayani" },
  { value: "24/7", label: "Monitoring Aktif" },
  { value: "99.9%", label: "Uptime Sistem" },
];

export default function LandingPage() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(isLoggedIn());
  }, []);

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* ── HEADER ── */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--color-border-light)",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 1.5rem",
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div
              style={{
                width: 36,
                height: 36,
                background: "linear-gradient(135deg, #1B6B3A, #2D8B52)",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: 800,
                fontSize: "0.875rem",
              }}
            >
              KD
            </div>
            <span style={{ fontWeight: 700, fontSize: "1.125rem", color: "var(--color-ink)" }}>
              KopDesa Loop
            </span>
          </div>
          <nav style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            {loggedIn ? (
              <Link href="/dashboard" className="btn-primary" style={{ fontSize: "0.875rem", padding: "0.5rem 1.25rem" }}>
                Dashboard →
              </Link>
            ) : (
              <Link href="/login" className="btn-primary" style={{ fontSize: "0.875rem", padding: "0.5rem 1.25rem" }}>
                Masuk
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* ── HERO ── */}
      <section
        className="gradient-hero"
        style={{
          paddingTop: "calc(64px + 5rem)",
          paddingBottom: "5rem",
          color: "white",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative circles */}
        <div
          style={{
            position: "absolute",
            top: -100,
            right: -100,
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.03)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -150,
            left: -50,
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.04)",
          }}
        />

        <div
          style={{ maxWidth: 1200, margin: "0 auto", padding: "0 1.5rem", position: "relative" }}
        >
          <div style={{ maxWidth: 640 }}>
            <div
              className="animate-fade-in-up"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.375rem 1rem",
                background: "rgba(255,255,255,0.12)",
                borderRadius: 9999,
                fontSize: "0.8125rem",
                fontWeight: 500,
                marginBottom: "1.5rem",
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              🏛️ Sistem Koperasi Digital Pemerintah
            </div>

            <h1
              className="animate-fade-in-up delay-100"
              style={{
                fontSize: "clamp(2rem, 5vw, 3.25rem)",
                fontWeight: 800,
                lineHeight: 1.15,
                marginBottom: "1.5rem",
                letterSpacing: "-0.02em",
              }}
            >
              Kelola Koperasi Desa
              <br />
              <span style={{ color: "var(--color-accent)" }}>Lebih Cerdas & Efisien</span>
            </h1>

            <p
              className="animate-fade-in-up delay-200"
              style={{
                fontSize: "1.125rem",
                lineHeight: 1.7,
                opacity: 0.9,
                marginBottom: "2rem",
              }}
            >
              Platform digital terintegrasi untuk mengelola inventaris, transaksi, dan anggota
              koperasi desa — diperkuat dengan AI dan WhatsApp.
            </p>

            <div
              className="animate-fade-in-up delay-300"
              style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}
            >
              <Link href={loggedIn ? "/dashboard" : "/login"} className="btn-white">
                {loggedIn ? "Buka Dashboard" : "Mulai Sekarang"}
                <IconArrowRight />
              </Link>
              <a href="#features" className="btn-outline" style={{ color: "white", borderColor: "rgba(255,255,255,0.3)" }}>
                Pelajari Lebih Lanjut
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section
        style={{
          background: "var(--color-surface)",
          borderBottom: "1px solid var(--color-border-light)",
          padding: "2rem 1.5rem",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "1.5rem",
            textAlign: "center",
          }}
        >
          {stats.map((s, i) => (
            <div key={i} className="animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--color-primary)" }}>
                {s.value}
              </div>
              <div style={{ fontSize: "0.8125rem", color: "var(--color-ink-muted)", marginTop: 4 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" style={{ padding: "5rem 1.5rem", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h2
            style={{
              fontSize: "2rem",
              fontWeight: 800,
              color: "var(--color-ink)",
              marginBottom: "0.75rem",
            }}
          >
            Fitur Unggulan
          </h2>
          <p style={{ color: "var(--color-ink-secondary)", maxWidth: 500, margin: "0 auto", lineHeight: 1.6 }}>
            Semua yang dibutuhkan koperasi desa untuk beroperasi secara modern dan efisien.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {features.map((f, i) => (
            <div
              key={i}
              className="card animate-fade-in-up"
              style={{
                padding: "2rem",
                animationDelay: `${i * 100}ms`,
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 12,
                  background: "var(--color-primary-light)",
                  color: "var(--color-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "1.25rem",
                }}
              >
                {f.icon}
              </div>
              <h3 style={{ fontWeight: 700, fontSize: "1.0625rem", marginBottom: "0.5rem" }}>
                {f.title}
              </h3>
              <p style={{ fontSize: "0.875rem", color: "var(--color-ink-secondary)", lineHeight: 1.65 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section
        className="gradient-primary"
        style={{ padding: "4rem 1.5rem", textAlign: "center", color: "white" }}
      >
        <h2 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.75rem" }}>
          Siap Memulai?
        </h2>
        <p style={{ opacity: 0.9, maxWidth: 480, margin: "0 auto 1.5rem", lineHeight: 1.6 }}>
          Bergabung dengan ratusan koperasi desa yang telah menggunakan KopDesa Loop untuk
          mengelola operasional mereka.
        </p>
        <Link href={loggedIn ? "/dashboard" : "/login"} className="btn-white">
          {loggedIn ? "Buka Dashboard" : "Masuk Sekarang"}
          <IconArrowRight />
        </Link>
      </section>

      {/* ── FOOTER ── */}
      <footer
        style={{
          background: "var(--color-surface)",
          borderTop: "1px solid var(--color-border-light)",
          padding: "2rem 1.5rem",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div
              style={{
                width: 28,
                height: 28,
                background: "linear-gradient(135deg, #1B6B3A, #2D8B52)",
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: 800,
                fontSize: "0.625rem",
              }}
            >
              KD
            </div>
            <span style={{ fontWeight: 600, fontSize: "0.875rem" }}>KopDesa Loop</span>
          </div>
          <p style={{ fontSize: "0.8125rem", color: "var(--color-ink-muted)" }}>
            © 2026 KopDesa Loop. Sistem Pengelolaan Koperasi Desa Digital.
          </p>
        </div>
      </footer>

      {/* ── FLOATING WHATSAPP BUTTON ── */}
      <a
        href="#"
        className="animate-fade-in-up"
        style={{
          position: "fixed",
          bottom: "2rem",
          right: "2rem",
          background: "#25D366",
          color: "white",
          padding: "0.75rem 1.5rem",
          borderRadius: 9999,
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          boxShadow: "0 10px 25px -5px rgba(37, 211, 102, 0.4)",
          textDecoration: "none",
          fontWeight: 600,
          fontSize: "0.9375rem",
          zIndex: 100,
          animationDelay: "500ms"
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
        </svg>
        Coba AI WhatsApp
      </a>
    </div>
  );
}