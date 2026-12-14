import React, { useMemo, useRef, useState } from 'react';
import { Banknote, Download, QrCode, Upload } from 'lucide-react';
import type { DagangkuDB, Expense, Sale } from '../types/pos';
import {
  exportReportCsv,
  formatRupiah,
  getDaysAgoIso,
  getMonthStartIso,
  getTodayIso,
  sumBy,
} from '../utils/format';

interface LaporanPageProps {
  db: DagangkuDB;
  sales: Sale[];
  expenses: Expense[];
  onRestoreDatabase: (data: DagangkuDB) => boolean | Promise<boolean>;
  onToast: (message: string) => void;
}

export const LaporanPage: React.FC<LaporanPageProps> = ({
  db,
  sales,
  expenses,
  onRestoreDatabase,
  onToast,
}) => {
  const [startInput, setStartInput] = useState(getTodayIso);
  const [endInput, setEndInput] = useState(getTodayIso);
  const [appliedStart, setAppliedStart] = useState(getTodayIso);
  const [appliedEnd, setAppliedEnd] = useState(getTodayIso);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reportData = useMemo(() => {
    const filteredSales = sales.filter(
      (s) => s.status !== 'Dibatalkan' && s.date >= appliedStart && s.date <= appliedEnd
    );
    const filteredExpenses = expenses.filter(
      (e) => e.date >= appliedStart && e.date <= appliedEnd
    );

    const totalSales = sumBy(filteredSales, (s) => s.total);
    const totalExpenses = sumBy(filteredExpenses, (e) => e.amount);
    const net = totalSales - totalExpenses;
    const cashSales = sumBy(
      filteredSales.filter((s) => s.method === 'Tunai'),
      (s) => s.total
    );
    const qrisSales = sumBy(
      filteredSales.filter((s) => s.method === 'QRIS'),
      (s) => s.total
    );

    const categoryMap: Record<string, number> = {};
    filteredExpenses.forEach((e) => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
    });

    return {
      totalSales,
      totalExpenses,
      net,
      count: filteredSales.length,
      cashSales,
      qrisSales,
      categories: Object.entries(categoryMap).sort((a, b) => b[1] - a[1]),
    };
  }, [sales, expenses, appliedStart, appliedEnd]);

  const applyPreset = (start: string, end: string) => {
    setStartInput(start);
    setEndInput(end);
    setAppliedStart(start);
    setAppliedEnd(end);
  };

  const handleApply = () => {
    if (startInput > endInput) {
      onToast('Tanggal awal tidak boleh melebihi tanggal akhir');
      return;
    }
    setAppliedStart(startInput);
    setAppliedEnd(endInput);
  };

  const handleBackupJson = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadangan-dagangku-${getTodayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Cadangan data berhasil diunduh');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as DagangkuDB;
      const ok = await onRestoreDatabase(parsed);
      onToast(ok ? 'Data berhasil dipulihkan' : 'Format file cadangan tidak valid');
    } catch {
      onToast('Gagal membaca file cadangan');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      <section className="bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 pb-5 border-b border-[#e8eeea]">
          <div>
            <h3 className="text-[15px] font-extrabold text-[#192d27]">Laporan keuangan</h3>
            <p className="text-xs text-[#7c8b84] mt-0.5">
              Ringkasan penjualan, pengeluaran, dan metode pembayaran
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-[#f2f6f4] rounded-lg">
              <button
                type="button"
                onClick={() => applyPreset(getTodayIso(), getTodayIso())}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-md text-[#53635a] hover:text-[#192d27] hover:bg-white transition-colors whitespace-nowrap"
              >
                Hari ini
              </button>
              <button
                type="button"
                onClick={() => applyPreset(getDaysAgoIso(6), getTodayIso())}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-md text-[#53635a] hover:text-[#192d27] hover:bg-white transition-colors whitespace-nowrap"
              >
                7 hari
              </button>
              <button
                type="button"
                onClick={() => applyPreset(getMonthStartIso(), getTodayIso())}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-md text-[#53635a] hover:text-[#192d27] hover:bg-white transition-colors whitespace-nowrap"
              >
                Bulan ini
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="Tanggal mulai"
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                className="border border-[#e3eae5] rounded-lg px-2.5 py-2 text-xs tabular-nums text-[#192d27] bg-white focus:border-[#74b38c] focus:outline-none"
              />
              <span className="text-xs text-[#7c8b84]">s/d</span>
              <input
                type="date"
                aria-label="Tanggal akhir"
                value={endInput}
                onChange={(e) => setEndInput(e.target.value)}
                className="border border-[#e3eae5] rounded-lg px-2.5 py-2 text-xs tabular-nums text-[#192d27] bg-white focus:border-[#74b38c] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApply}
                className="rounded-lg bg-[#1c6b4c] hover:bg-[#15563c] text-white px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                Tampilkan
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 py-5 border-b border-[#e8eeea]">
          <div className="rounded-xl bg-[#f8fbf9] p-4">
            <span className="text-xs text-[#65756c]">Omzet</span>
            <strong className="block mt-2 text-lg sm:text-xl font-extrabold font-display text-[#192d27] tabular-nums">
              {formatRupiah(reportData.totalSales)}
            </strong>
          </div>

          <div className="rounded-xl bg-[#f8fbf9] p-4">
            <span className="text-xs text-[#65756c]">Pengeluaran</span>
            <strong className="block mt-2 text-lg sm:text-xl font-extrabold font-display text-[#192d27] tabular-nums">
              {formatRupiah(reportData.totalExpenses)}
            </strong>
          </div>

          <div className="rounded-xl bg-[#eaf5ee] p-4">
            <span className="text-xs text-[#244b37] font-medium">Selisih</span>
            <strong className="block mt-2 text-lg sm:text-xl font-extrabold font-display text-[#1c6b4c] tabular-nums">
              {formatRupiah(reportData.net)}
            </strong>
          </div>

          <div className="rounded-xl bg-[#f8fbf9] p-4">
            <span className="text-xs text-[#65756c]">Jumlah transaksi</span>
            <strong className="block mt-2 text-lg sm:text-xl font-extrabold font-display text-[#192d27] tabular-nums">
              {reportData.count}
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6">
          <div>
            <h4 className="text-sm font-extrabold text-[#192d27] mb-3">Rincian pembayaran</h4>
            <div className="divide-y divide-[#eff2f0]">
              <div className="py-3 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-[#53635a] font-medium">
                  <Banknote className="w-4 h-4 text-[#1c6b4c]" />
                  <span>Tunai</span>
                </span>
                <b className="text-sm font-bold text-[#192d27] tabular-nums">
                  {formatRupiah(reportData.cashSales)}
                </b>
              </div>
              <div className="py-3 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-[#53635a] font-medium">
                  <QrCode className="w-4 h-4 text-[#a86a1d]" />
                  <span>QRIS</span>
                </span>
                <b className="text-sm font-bold text-[#192d27] tabular-nums">
                  {formatRupiah(reportData.qrisSales)}
                </b>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-extrabold text-[#192d27] mb-3">
              Pengeluaran berdasarkan kategori
            </h4>
            {reportData.categories.length > 0 ? (
              <div className="divide-y divide-[#eff2f0]">
                {reportData.categories.map(([cat, total]) => (
                  <div
                    key={cat}
                    className="py-3 flex items-center justify-between text-xs"
                  >
                    <span className="text-[#53635a] font-medium">{cat}</span>
                    <b className="text-sm font-bold text-[#192d27] tabular-nums">
                      {formatRupiah(total)}
                    </b>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-xs text-[#7c8b84]">
                Belum ada pengeluaran pada periode ini.
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-[#e8eeea] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => exportReportCsv(sales, expenses, appliedStart, appliedEnd)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1c6b4c] hover:bg-[#15563c] text-white px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Unduh laporan CSV</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBackupJson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#edf4ef] hover:bg-[#e1ede5] text-[#286448] px-3.5 py-2.5 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Cadangkan data (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3eae5] bg-white hover:bg-[#f8faf8] text-[#192d27] px-3.5 py-2.5 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Pulihkan data</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleRestoreFile}
              className="hidden"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
