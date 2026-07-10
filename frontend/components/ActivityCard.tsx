interface Activity {
  id: string;
  memberName: string;
  intent: string | null;
  message: string;
  response: string | null;
  createdAt: string;
}

const intentLabel: Record<string, string> = {
  CHECK_STOCK: "Cek Stok",
  UPDATE_STOCK: "Update Stok",
  CREATE_TRANSACTION: "Transaksi",
  DAILY_SUMMARY: "Ringkasan",
  RESTOCK_RECOMMENDATION: "Rekomendasi",
};

export default function ActivityCard({ activities }: { activities: Activity[] }) {
  return (
    <div className="rounded-2xl border p-5 md:col-span-2" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
      <p className="text-sm text-gray-500 mb-3">Aktivitas Terbaru (WhatsApp)</p>
      {activities.length === 0 ? (
        <p className="text-sm text-gray-400">Belum ada percakapan.</p>
      ) : (
        <ul className="divide-y" style={{ borderColor: "var(--color-border)" }}>
          {activities.map((a) => (
            <li key={a.id} className="py-2 text-sm flex justify-between gap-3">
              <div>
                <span className="font-medium">{a.memberName}</span>
                <span className="text-gray-500"> — "{a.message}"</span>
              </div>
              {a.intent && (
                <span className="text-xs shrink-0 px-2 py-1 rounded-full" style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}>
                  {intentLabel[a.intent] ?? a.intent}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
