interface Recommendation {
  productName: string;
  stock: number;
  daysUntilEmpty: number;
  confidence: number;
  reason: string;
}

export default function RecommendationCard({ recommendation }: { recommendation: Recommendation | null }) {
  return (
    <div
      className="rounded-2xl border p-5"
      style={{ borderColor: "var(--color-primary)", background: "var(--color-primary-light)" }}
    >
      <p className="text-sm mb-2" style={{ color: "var(--color-primary)" }}>
        💡 Rekomendasi Hermes
      </p>
      {!recommendation ? (
        <p className="text-sm text-gray-500">Belum ada rekomendasi restock saat ini.</p>
      ) : (
        <>
          <p className="font-semibold text-lg mb-1">
            Restock {recommendation.productName}
          </p>
          <p className="text-sm text-gray-600 mb-2">{recommendation.reason}</p>
          <div className="text-xs inline-block px-2 py-1 rounded-full font-semibold" style={{ background: "var(--color-primary)", color: "white" }}>
            Confidence {recommendation.confidence}%
          </div>
        </>
      )}
    </div>
  );
}
