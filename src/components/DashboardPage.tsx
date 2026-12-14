import React from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Plus,
  Receipt,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import type { Expense, PageId, Sale } from '../types/pos';
import { formatRupiah, getTodayIso, sumBy } from '../utils/format';

interface DashboardPageProps {
  sales: Sale[];
  expenses: Expense[];
  onNavigate: (page: PageId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  sales,
  expenses,
  onNavigate,
}) => {
  const today = getTodayIso();
  const activeSales = sales.filter((x) => x.status !== 'Dibatalkan');
  const todaySales = activeSales.filter((x) => x.date === today);
  const todayExpenses = expenses.filter((x) => x.date === today);

  const totalSales = sumBy(todaySales, (x) => x.total);
  const cashTotal = sumBy(
    todaySales.filter((x) => x.method === 'Tunai'),
    (x) => x.total
  );
  const qrisTotal = sumBy(
    todaySales.filter((x) => x.method === 'QRIS'),
    (x) => x.total
  );
  const totalExpenses = sumBy(todayExpenses, (x) => x.amount);
  const netToday = totalSales - totalExpenses;

  const recentSales = [...activeSales].reverse().slice(0, 5);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const qrisRatio = totalSales > 0 ? qrisTotal / totalSales : 0;
  const cashRatio = totalSales > 0 ? cashTotal / totalSales : 0;
  const qrisDash = qrisRatio * circumference;
  const cashDash = cashRatio * circumference;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-gradient-to-br from-[#173b2d] to-[#286449] px-6 py-6 sm:px-8 sm:py-7 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="max-w-xl">
          <div className="text-[11px] font-bold tracking-[0.16em] text-[#b9e4c8]">
            Ringkasan Usaha
          </div>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold leading-snug text-white">
            Selamat datang di DAGANGKU POS
          </h2>
          <p className="mt-1.5 text-[13px] text-[#d1e3d8] leading-relaxed">
            Pantau penjualan dan keuangan usaha makanan &amp; minuman Anda dalam satu tempat.
          </p>
        </div>
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('kasir')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#b8e4c8] hover:bg-[#a3dab7] text-[#132b25] px-5 py-3 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Buka Kasir</span>
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        <article className="bg-white border border-[#e8eeea] rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#65756c]">
            <span>Omzet hari ini</span>
            <span className="w-7 h-7 rounded-lg bg-[#edf6f0] text-[#1c6b4c] grid place-items-center shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <strong className="block mt-3 text-lg sm:text-[22px] font-extrabold font-display text-[#192d27] tabular-nums tracking-tight">
            {formatRupiah(totalSales)}
          </strong>
          <small className="block mt-1 text-[11px] text-[#7c8b84]">
            Total penjualan tercatat
          </small>
        </article>

        <article className="bg-white border border-[#e8eeea] rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#65756c]">
            <span>Transaksi hari ini</span>
            <span className="w-7 h-7 rounded-lg bg-[#edf6f0] text-[#1c6b4c] grid place-items-center shrink-0">
              <Receipt className="w-4 h-4" />
            </span>
          </div>
          <strong className="block mt-3 text-lg sm:text-[22px] font-extrabold font-display text-[#192d27] tabular-nums tracking-tight">
            {todaySales.length}
          </strong>
          <small className="block mt-1 text-[11px] text-[#7c8b84]">
            Transaksi berhasil dicatat
          </small>
        </article>

        <article className="bg-white border border-[#e8eeea] rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#65756c]">
            <span>Pengeluaran hari ini</span>
            <span className="w-7 h-7 rounded-lg bg-[#fdf3e7] text-[#a86a1d] grid place-items-center shrink-0">
              <ArrowDownRight className="w-4 h-4" />
            </span>
          </div>
          <strong className="block mt-3 text-lg sm:text-[22px] font-extrabold font-display text-[#192d27] tabular-nums tracking-tight">
            {formatRupiah(totalExpenses)}
          </strong>
          <small className="block mt-1 text-[11px] text-[#7c8b84]">
            Pembelian dan biaya usaha
          </small>
        </article>

        <article className="bg-[#eaf5ee] border border-[#dceee2] rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#244b37] font-medium">
            <span>Selisih hari ini</span>
            <span className="w-7 h-7 rounded-lg bg-white text-[#1c6b4c] grid place-items-center shrink-0">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <strong className="block mt-3 text-lg sm:text-[22px] font-extrabold font-display text-[#1c6b4c] tabular-nums tracking-tight">
            {formatRupiah(netToday)}
          </strong>
          <small className="block mt-1 text-[11px] text-[#456856]">
            Omzet dikurangi pengeluaran
          </small>
        </article>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <article className="lg:col-span-7 bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-[15px] font-extrabold text-[#192d27]">Penjualan terbaru</h3>
              <p className="text-xs text-[#7c8b84] mt-0.5">Transaksi yang baru dicatat</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('riwayat')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1c6b4c] hover:text-[#15563c] whitespace-nowrap shrink-0"
            >
              <span>Lihat semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentSales.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse whitespace-nowrap">
                <thead>
                  <tr className="border-b border-[#e8eeea] text-left text-[11px] font-bold tracking-wider text-[#7c8b84]">
                    <th className="py-2.5 pr-3">Waktu</th>
                    <th className="py-2.5 px-3">Pelanggan</th>
                    <th className="py-2.5 px-3">Pembayaran</th>
                    <th className="py-2.5 pl-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f3f1] text-[13px]">
                  {recentSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-[#f8fbf9] transition-colors">
                      <td className="py-3 pr-3 font-mono text-xs text-[#65756c] tabular-nums">
                        {sale.time || '-'}
                      </td>
                      <td className="py-3 px-3 text-[#23382e] font-medium">
                        {sale.customer || 'Pelanggan umum'}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`text-xs font-semibold ${
                            sale.method === 'QRIS' ? 'text-[#a86a1d]' : 'text-[#1c6b4c]'
                          }`}
                        >
                          {sale.method}
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right font-bold text-[#192d27] tabular-nums">
                        {formatRupiah(sale.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm text-[#7c8b84]">Belum ada transaksi hari ini.</p>
              <button
                type="button"
                onClick={() => onNavigate('kasir')}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#edf5ef] hover:bg-[#dfeee4] text-[#1c6b4c] px-4 py-2 text-xs font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Catat transaksi pertama</span>
              </button>
            </div>
          )}
        </article>

        <article className="lg:col-span-5 bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
          <div className="mb-4">
            <h3 className="text-[15px] font-extrabold text-[#192d27]">Metode pembayaran</h3>
            <p className="text-xs text-[#7c8b84] mt-0.5">Komposisi omzet hari ini</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-3">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#e9efeb"
                  strokeWidth="18"
                />
                {totalSales > 0 && (
                  <>
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke="#1d714f"
                      strokeWidth="18"
                      strokeDasharray={`${cashDash} ${circumference}`}
                      strokeDashoffset={0}
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke="#f3a64a"
                      strokeWidth="18"
                      strokeDasharray={`${qrisDash} ${circumference}`}
                      strokeDashoffset={-cashDash}
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                <span className="text-[13px] font-extrabold font-display text-[#192d27] tabular-nums leading-tight">
                  {formatRupiah(totalSales)}
                </span>
                <span className="text-[10px] text-[#7c8b84] mt-0.5">Total omzet</span>
              </div>
            </div>

            <div className="space-y-4 w-full sm:w-auto min-w-[140px]">
              <div className="flex items-start gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1d714f] mt-1 shrink-0" />
                <div>
                  <div className="text-xs text-[#65756c]">
                    Tunai{' '}
                    <span className="text-[#7c8b84] tabular-nums">
                      ({totalSales > 0 ? Math.round(cashRatio * 100) : 0}%)
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#192d27] tabular-nums mt-0.5">
                    {formatRupiah(cashTotal)}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f3a64a] mt-1 shrink-0" />
                <div>
                  <div className="text-xs text-[#65756c]">
                    QRIS{' '}
                    <span className="text-[#7c8b84] tabular-nums">
                      ({totalSales > 0 ? Math.round(qrisRatio * 100) : 0}%)
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#192d27] tabular-nums mt-0.5">
                    {formatRupiah(qrisTotal)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigate('kasir')}
          className="bg-white border border-[#e8eeea] hover:border-[#8dbda0] rounded-xl p-4 flex items-center gap-3.5 text-left transition-colors"
        >
          <span className="w-10 h-10 rounded-xl bg-[#edf6f0] text-[#1c6b4c] grid place-items-center shrink-0">
            <Plus className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <strong className="block text-[13px] font-bold text-[#192d27]">Buat transaksi</strong>
            <small className="block text-[11px] text-[#7c8b84] mt-0.5">
              Catat penjualan baru
            </small>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pengeluaran')}
          className="bg-white border border-[#e8eeea] hover:border-[#8dbda0] rounded-xl p-4 flex items-center gap-3.5 text-left transition-colors"
        >
          <span className="w-10 h-10 rounded-xl bg-[#fdf3e7] text-[#a86a1d] grid place-items-center shrink-0">
            <ArrowUpRight className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <strong className="block text-[13px] font-bold text-[#192d27]">
              Catat pengeluaran
            </strong>
            <small className="block text-[11px] text-[#7c8b84] mt-0.5">
              Pembelian barang / bahan
            </small>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('produk')}
          className="bg-white border border-[#e8eeea] hover:border-[#8dbda0] rounded-xl p-4 flex items-center gap-3.5 text-left transition-colors"
        >
          <span className="w-10 h-10 rounded-xl bg-[#edf6f0] text-[#1c6b4c] grid place-items-center shrink-0">
            <UtensilsCrossed className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <strong className="block text-[13px] font-bold text-[#192d27]">Atur menu</strong>
            <small className="block text-[11px] text-[#7c8b84] mt-0.5">
              Tambah makanan &amp; minuman
            </small>
          </span>
        </button>
      </section>
    </div>
  );
};
