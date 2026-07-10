interface StockItem {
  id: string;
  name: string;
  stock: number;
  minimumStock: number;
  unit: string;
}

export default function CriticalStockCard({ items }: { items: StockItem[] }) {
  return (
    <div className="rounded-2xl border p-5" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
      <p className="text-sm text-gray-500 mb-3">Stok Kritis</p>
      {items.length === 0 ? (
        <p className="text-sm text-gray-400">Semua stok aman. 🎉</p>
      ) : (
        <ul className="space-y-2">
          {items.slice(0, 5).map((item) => (
            <li key={item.id} className="flex justify-between text-sm">
              <span>{item.name}</span>
              <span className="font-semibold" style={{ color: "var(--color-warn)" }}>
                {item.stock} {item.unit} <span className="text-gray-400 font-normal">(min {item.minimumStock})</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
