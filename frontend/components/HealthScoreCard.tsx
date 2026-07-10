interface Props {
  score: number;
  breakdown: {
    criticalStockCount: number;
    pendingRequestCount: number;
    failedTransactionCount: number;
  };
}

function scoreColor(score: number) {
  if (score >= 80) return "#3F6B4C"; // hijau — sehat
  if (score >= 50) return "#B8622E"; // terakota — perlu perhatian
  return "#C4471F"; // merah tanah — kritis
}

export default function HealthScoreCard({ score, breakdown }: Props) {
  return (
    <div className="rounded-2xl border p-5" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
      <p className="text-sm text-gray-500 mb-1">Kesehatan Koperasi</p>
      <div className="flex items-end gap-2 mb-3">
        <span className="text-5xl font-bold" style={{ color: scoreColor(score) }}>
          {score}
        </span>
        <span className="text-gray-400 mb-1">/ 100</span>
      </div>
      <ul className="text-sm text-gray-600 space-y-1">
        <li>Stok kritis: {breakdown.criticalStockCount} produk</li>
        <li>Permintaan tertunda: {breakdown.pendingRequestCount}</li>
        <li>Transaksi gagal (7 hari): {breakdown.failedTransactionCount}</li>
      </ul>
    </div>
  );
}
