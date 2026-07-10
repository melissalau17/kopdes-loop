import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "KopDesa Loop",
  description: "AI Cooperative Operating System — dikelola lewat WhatsApp",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <header className="border-b" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link href="/dashboard" className="font-bold text-lg" style={{ color: "var(--color-primary)" }}>
              KopDesa Loop
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/products">Produk</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
