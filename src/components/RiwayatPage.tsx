import React, { useMemo, useState } from 'react';
import { FileDown, Printer, Receipt, Search } from 'lucide-react';
import type { Sale } from '../types/pos';
import { formatDateId, formatRupiah } from '../utils/format';
import { Modal } from './Modal';
import { openReceipt } from '../utils/receipt';

interface RiwayatPageProps {
  sales: Sale[];
}

export const RiwayatPage: React.FC<RiwayatPageProps> = ({ sales }) => {
  const [search, setSearch] = useState('');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...sales].reverse().filter((s) => {
      const cust = (s.customer || 'pelanggan umum').toLowerCase();
      const idMatch = s.id.toLowerCase().includes(q);
      const itemMatch = s.items.some((i) => i.name.toLowerCase().includes(q));
      return cust.includes(q) || idMatch || itemMatch;
    });
  }, [sales, search]);

  return (
    <>
      <section className="bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h3 className="text-[15px] font-extrabold text-[#192d27]">Riwayat transaksi</h3>
            <p className="text-xs text-[#7c8b84] mt-0.5">
              Semua transaksi penjualan yang tersimpan di perangkat
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#7c8b84] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari transaksi..."
              className="w-full border border-[#e3eae5] rounded-xl pl-9 pr-3.5 py-2 text-xs bg-white text-[#192d27] placeholder:text-[#91a098] focus:border-[#74b38c] focus:outline-none"
            />
          </div>
        </div>

        {filteredSales.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse whitespace-nowrap">
              <thead>
                <tr className="border-b border-[#e8eeea] text-left text-[11px] font-bold tracking-wider text-[#7c8b84]">
                  <th className="py-3 pr-3">Tanggal</th>
                  <th className="py-3 px-3">No. Transaksi</th>
                  <th className="py-3 px-3">Pelanggan</th>
                  <th className="py-3 px-3">Item</th>
                  <th className="py-3 px-3">Metode</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Total</th>
                  <th className="py-3 pl-3 text-right">Struk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f3f1] text-[13px]">
                {filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-[#f8fbf9] transition-colors">
                    <td className="py-3.5 pr-3 text-xs text-[#53635a] tabular-nums">
                      {formatDateId(sale.date)} {sale.time}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-[#65756c] tabular-nums">
                      {sale.id.slice(-7).toUpperCase()}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#192d27]">
                      {sale.customer || 'Pelanggan umum'}
                    </td>
                    <td className="py-3.5 px-3 text-[#53635a] max-w-[260px] truncate">
                      {sale.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`text-xs font-semibold ${
                          sale.method === 'QRIS' ? 'text-[#a86a1d]' : 'text-[#1c6b4c]'
                        }`}
                      >
                        {sale.method}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">{sale.status === 'Dibatalkan' ? <span className="text-xs font-bold text-red-600">Dibatalkan</span> : <span className="text-xs font-semibold text-[#1c6b4c]">Tercatat</span>}</td>
                    <td className={`py-3.5 px-3 text-right font-bold tabular-nums ${sale.status === 'Dibatalkan' ? 'text-red-500 line-through' : 'text-[#192d27]'}`}>
                      {formatRupiah(sale.total)}
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedSale(sale)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#1c6b4c] hover:text-[#15563c]"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Detail</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-sm text-[#7c8b84]">
            Belum ada transaksi yang sesuai.
          </div>
        )}
      </section>

      <Modal
        open={!!selectedSale}
        title="Rincian transaksi"
        onClose={() => setSelectedSale(null)}
        maxWidthClass="max-w-[400px]"
      >
        {selectedSale && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between text-[#65756c] pb-3 border-b border-[#e8eeea]">
              <div>
                <div className="font-mono font-bold text-[#192d27]">
                  #{selectedSale.id.slice(-7).toUpperCase()}
                </div>
                <div className="mt-0.5 tabular-nums">
                  {formatDateId(selectedSale.date)} · {selectedSale.time}
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-[#192d27]">
                  {selectedSale.customer || 'Pelanggan umum'}
                </div>
                <div
                  className={`mt-0.5 font-semibold ${
                    selectedSale.method === 'QRIS' ? 'text-[#a86a1d]' : 'text-[#1c6b4c]'
                  }`}
                >
                  {selectedSale.method}
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#f0f3f1]">
              {selectedSale.items.map((item) => (
                <div key={item.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[#192d27]">{item.name}</div>
                    <div className="text-[11px] text-[#7c8b84] tabular-nums">
                      {item.qty} × {formatRupiah(item.price)}
                    </div>
                  </div>
                  <div className="font-bold text-[#192d27] tabular-nums">
                    {formatRupiah(item.price * item.qty)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#e8eeea] space-y-1.5">
              <div className="flex items-center justify-between text-sm font-extrabold text-[#192d27]">
                <span>Total</span>
                <span className="text-[#1c6b4c] tabular-nums">
                  {formatRupiah(selectedSale.total)}
                </span>
              </div>
              {selectedSale.method === 'Tunai' && (
                <>
                  <div className="flex items-center justify-between text-[#65756c]">
                    <span>Uang diterima</span>
                    <span className="tabular-nums font-medium">
                      {formatRupiah(selectedSale.received)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#65756c]">
                    <span>Kembalian</span>
                    <span className="tabular-nums font-medium">
                      {formatRupiah(selectedSale.change)}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => openReceipt(selectedSale, 'print')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1c6b4c] hover:bg-[#15563c] text-white py-2.5 px-3 text-xs font-bold transition-colors"
              >
                <Printer className="w-4 h-4" /> Cetak struk
              </button>
              <button
                type="button"
                onClick={() => openReceipt(selectedSale, 'pdf')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#edf4ef] hover:bg-[#e1ede5] text-[#286448] py-2.5 px-3 text-xs font-bold transition-colors"
              >
                <FileDown className="w-4 h-4" /> Export PDF
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSale(null)}
              className="w-full rounded-xl border border-[#e8eeea] hover:bg-[#f8faf8] text-[#53635a] py-2.5 text-xs font-bold transition-colors"
            >
              Tutup
            </button>
          </div>
        )}
      </Modal>
    </>
  );
};
