import { Award, Banknote, BookOpen, Clock, ReceiptText, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../data/mockData';

const HOUR_BUCKETS = [
  { label: '07', min: 6, max: 8 },
  { label: '09', min: 8, max: 10 },
  { label: '11', min: 10, max: 12 },
  { label: '13', min: 12, max: 14 },
  { label: '15', min: 14, max: 16 },
  { label: '17', min: 16, max: 18 },
  { label: '19', min: 18, max: 22 },
];

function extractHour(trx) {
  if (trx.rawTime) {
    const d = new Date(trx.rawTime);
    if (!Number.isNaN(d.getTime())) return d.getHours();
  }
  const match = String(trx.time || '').match(/^(\d{1,2})\./);
  if (match) return Number(match[1]);
  return new Date().getHours();
}

export default function PemilikLaporanPage() {
  const { transactions } = useStore();
  const [period, setPeriod] = useState('hari');

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;

    return transactions.filter((trx) => {
      if (!trx.rawTime) return true; // Keep newly added local transactions in both views
      const ts = new Date(trx.rawTime).getTime();
      if (Number.isNaN(ts)) return true;
      return period === 'hari' ? ts >= startOfToday : ts >= weekAgo;
    });
  }, [transactions, period]);

  const displayRevenue = useMemo(
    () => filteredTransactions.reduce((sum, trx) => sum + (Number(trx.total) || 0), 0),
    [filteredTransactions]
  );

  // Dynamic hourly trend from real transactions
  const hourlyTrend = useMemo(() => {
    const counts = HOUR_BUCKETS.map((b) => ({ label: b.label, count: 0, total: 0 }));
    for (const trx of filteredTransactions) {
      const hr = extractHour(trx);
      const idx = HOUR_BUCKETS.findIndex((b) => hr >= b.min && hr < b.max);
      const targetIdx = idx >= 0 ? idx : HOUR_BUCKETS.length - 1;
      counts[targetIdx].count += 1;
      counts[targetIdx].total += Number(trx.total) || 0;
    }
    const maxCount = Math.max(1, ...counts.map((c) => c.count));
    return counts.map((c) => ({
      ...c,
      pct: c.count === 0 ? 12 : Math.max(22, Math.round((c.count / maxCount) * 100)),
      busy: c.count > 0 && c.count >= Math.ceil(maxCount * 0.6),
    }));
  }, [filteredTransactions]);

  // Dynamic top selling products from real transactions
  const topSelling = useMemo(() => {
    const map = new Map();
    for (const trx of filteredTransactions) {
      for (const item of trx.items || []) {
        const key = item.name || 'Produk';
        map.set(key, (map.get(key) || 0) + (Number(item.quantity) || 1));
      }
    }
    return [...map.entries()]
      .map(([name, sold]) => ({ name, sold }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 4);
  }, [filteredTransactions]);

  const maxSold = topSelling[0]?.sold || 1;

  const paymentBreakdown = useMemo(() => {
    let tunai = 0;
    let kasbon = 0;
    for (const trx of filteredTransactions) {
      if (String(trx.paymentMethod || '').toLowerCase().includes('kasbon')) {
        kasbon += trx.total;
      } else {
        tunai += trx.total;
      }
    }
    const total = Math.max(1, tunai + kasbon);
    return {
      tunai,
      kasbon,
      tunaiPct: Math.round((tunai / total) * 100),
      kasbonPct: Math.round((kasbon / total) * 100),
    };
  }, [filteredTransactions]);

  return (
    <div className="px-5 pt-6 pb-8 space-y-5 animate-fade-in">
      <header className="space-y-1">
        <p className="text-xs font-bold text-[#5C6460]">Toko Yuli</p>
        <h1 className="text-[26px] font-extrabold text-[#1F2421] leading-tight">
          Laporan Penjualan
        </h1>
      </header>

      {/* Toggle Hari Ini / Minggu Ini */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-full bg-[#EFE7D8] shadow-inner">
        {[
          { id: 'hari', label: 'Hari Ini' },
          { id: 'minggu', label: 'Minggu Ini' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPeriod(tab.id)}
            className={`py-2.5 rounded-full text-sm font-bold transition-all active:scale-95 ${
              period === tab.id
                ? 'bg-[#145A41] text-white shadow-sm'
                : 'text-[#5C6460]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Hero Card Omzet dengan Gradien & Dekorasi Abstrak */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#145A41] via-[#17684B] to-[#1E7E5B] rounded-2xl p-5 flex items-center justify-between shadow-md text-white">
        <div className="pointer-events-none absolute -right-6 -top-8 w-32 h-32 rounded-full bg-white/10 blur-xs" />
        <div className="pointer-events-none absolute right-12 -bottom-10 w-24 h-24 rounded-full bg-[#F5C451]/15" />

        <div className="relative space-y-1">
          <p className="text-xs font-bold text-white/80">
            Total Penjualan ({period === 'hari' ? 'Hari Ini' : '7 Hari Terakhir'})
          </p>
          <p className="text-3xl font-extrabold text-white">
            {formatRupiah(displayRevenue)}
          </p>
          <p className="text-xs font-semibold text-white/85">
            {filteredTransactions.length} transaksi tercatat
          </p>
        </div>

        <div className="relative w-12 h-12 rounded-2xl bg-white/15 text-[#F5C451] flex items-center justify-center shrink-0">
          <TrendingUp className="w-6 h-6" />
        </div>
      </div>

      {/* Grafik Jam Ramai & Sepi (Dinamis dari transaksi) */}
      <section className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#1F2421]">
              Jam Ramai &amp; Jam Sepi
            </h2>
            <p className="text-xs text-[#5C6460]">
              Dihitung otomatis dari transaksi ({filteredTransactions.length} trx)
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-[#E6F4EC] text-[#145A41] flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="relative h-32 pt-4">
          {/* Garis grid horizontal putus-putus */}
          <div className="pointer-events-none absolute inset-x-0 top-4 bottom-6 flex flex-col justify-between">
            <div className="border-b border-dashed border-[#E8E0D1]" />
            <div className="border-b border-dashed border-[#E8E0D1]" />
            <div className="border-b border-dashed border-[#E8E0D1]" />
          </div>

          <div className="relative grid grid-cols-7 gap-2 items-end h-full">
            {hourlyTrend.map((bar) => (
              <div
                key={bar.label}
                className="group flex flex-col items-center gap-1.5 h-full justify-end"
              >
                <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-extrabold text-[#145A41] bg-[#E6F4EC] px-1.5 py-0.5 rounded-md whitespace-nowrap">
                  {bar.count} trx
                </span>
                <div
                  className={`w-full rounded-t-xl origin-bottom transition-all duration-200 group-hover:scale-y-105 ${
                    bar.busy
                      ? 'bg-gradient-to-t from-[#145A41] to-[#26936C] group-hover:brightness-110'
                      : 'bg-gradient-to-t from-[#E5A93B] to-[#F7D174] group-hover:brightness-105'
                  }`}
                  style={{ height: `${Math.round(bar.pct * 0.72)}%` }}
                />
                <span className="text-[11px] font-bold text-[#5C6460]">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 text-[11px] font-bold text-[#5C6460] pt-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#145A41]" /> Jam ramai
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F5C451]" /> Jam sepi
          </span>
        </div>
      </section>

      {/* Breakdown Metode Bayar */}
      <section className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3 shadow-sm">
        <h2 className="text-base font-extrabold text-[#1F2421]">
          Ringkasan Metode Bayar
        </h2>
        <div className="space-y-2.5">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#145A41]">Tunai ({paymentBreakdown.tunaiPct}%)</span>
              <span className="text-[#1F2421]">{formatRupiah(paymentBreakdown.tunai)}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#F3ECE0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#145A41]"
                style={{ width: `${paymentBreakdown.tunaiPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#8A5A12]">Kasbon ({paymentBreakdown.kasbonPct}%)</span>
              <span className="text-[#1F2421]">{formatRupiah(paymentBreakdown.kasbon)}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#F3ECE0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F5C451]"
                style={{ width: `${paymentBreakdown.kasbonPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Produk Paling Laris (Dinamis) */}
      <section className="bg-white border border-[#E8E0D1] rounded-2xl p-4 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#1F2421]">
            Produk Paling Laris
          </h2>
          <Award className="w-5 h-5 text-[#B97222]" />
        </div>

        {topSelling.length === 0 ? (
          <p className="text-sm text-[#5C6460]">
            Belum ada data penjualan produk pada periode ini.
          </p>
        ) : (
          <div className="space-y-3">
            {topSelling.map((item, idx) => {
              const pct = Math.round((item.sold / maxSold) * 100);
              const medalClass =
                idx === 0
                  ? 'bg-[#F5C451] text-[#6B4408]'
                  : idx === 1
                    ? 'bg-[#E5E7EB] text-[#374151]'
                    : idx === 2
                      ? 'bg-[#F3D1B0] text-[#8A4B16]'
                      : 'bg-[#F3ECE0] text-[#5C6460]';
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ${medalClass}`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-bold text-[#1F2421]">{item.name}</span>
                    </div>
                    <span className="font-bold text-[#5C6460]">
                      {item.sold} terjual
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#F3ECE0] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        idx < 2
                          ? 'bg-gradient-to-r from-[#145A41] to-[#26936C]'
                          : 'bg-gradient-to-r from-[#B97222] to-[#F5C451]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Transaksi Terakhir */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ReceiptText className="w-5 h-5 text-[#145A41]" />
          <h2 className="text-lg font-extrabold text-[#1F2421]">
            Transaksi Terakhir
          </h2>
        </div>

        <div className="space-y-2.5">
          {filteredTransactions.map((trx) => {
            const isKasbon = String(trx.paymentMethod || '')
              .toLowerCase()
              .includes('kasbon');
            return (
              <div
                key={trx.id}
                className="bg-white border border-[#E8E0D1] rounded-2xl p-4 flex items-start gap-3 shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isKasbon
                      ? 'bg-[#FDF3DC] text-[#8A5A12]'
                      : 'bg-[#E6F4EC] text-[#145A41]'
                  }`}
                >
                  {isKasbon ? (
                    <BookOpen className="w-5 h-5" />
                  ) : (
                    <Banknote className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#5C6460]">
                      {trx.id} • {trx.time}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isKasbon
                          ? 'bg-[#FDF3DC] text-[#8A5A12]'
                          : 'bg-[#E6F4EC] text-[#145A41]'
                      }`}
                    >
                      {trx.paymentMethod}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#1F2421] truncate">
                    {trx.customerName}
                  </p>
                  <div className="flex items-center justify-between text-xs text-[#5C6460]">
                    <span className="truncate">
                      {trx.items.map((i) => `${i.name} (${i.quantity}x)`).join(', ')}
                    </span>
                    <span className="text-sm font-extrabold text-[#145A41] shrink-0 ml-2">
                      {formatRupiah(trx.total)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
