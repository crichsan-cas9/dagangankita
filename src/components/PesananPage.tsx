import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Loader2 } from 'lucide-react';
import type { Order, OrderStatus, PageId } from '../types/pos';
import { formatDateId, formatRupiah } from '../utils/format';

interface PesananPageProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onNavigate: (page: PageId) => void;
}

export const PesananPage: React.FC<PesananPageProps> = ({
  orders,
  onUpdateStatus,
  onNavigate,
}) => {
  const [statusFilter, setStatusFilter] = useState<'Semua' | OrderStatus>('Semua');

  const filteredOrders = useMemo(() => {
    return [...orders]
      .reverse()
      .filter((order) => statusFilter === 'Semua' || order.status === statusFilter);
  }, [orders, statusFilter]);

  const filterTabs: ('Semua' | OrderStatus)[] = ['Semua', 'Baru', 'Diproses', 'Selesai'];

  const renderStatusLabel = (status: OrderStatus) => {
    if (status === 'Selesai') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1c6b4c]">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Selesai</span>
        </span>
      );
    }
    if (status === 'Diproses') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#a86a1d]">
          <Loader2 className="w-3.5 h-3.5" />
          <span>Diproses</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#53635a]">
        <Clock className="w-3.5 h-3.5" />
        <span>Baru</span>
      </span>
    );
  };

  return (
    <section className="bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h3 className="text-[15px] font-extrabold text-[#192d27]">Daftar pesanan</h3>
          <p className="text-xs text-[#7c8b84] mt-0.5">
            Perbarui status pesanan pelanggan secara langsung
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#f2f6f4] rounded-lg self-start">
          {filterTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab
                  ? 'bg-white text-[#192d27] shadow-xs'
                  : 'text-[#65756c] hover:text-[#192d27]'
              }`}
            >
              {tab === 'Semua' ? 'Semua status' : tab}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap">
            <thead>
              <tr className="border-b border-[#e8eeea] text-left text-[11px] font-bold tracking-wider text-[#7c8b84]">
                <th className="py-3 pr-3">Waktu</th>
                <th className="py-3 px-3">Pelanggan</th>
                <th className="py-3 px-3">Pesanan</th>
                <th className="py-3 px-3 text-right">Total</th>
                <th className="py-3 px-3">Pembayaran</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3">Ubah status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f3f1] text-[13px]">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#f8fbf9] transition-colors">
                  <td className="py-3.5 pr-3 tabular-nums">
                    <div className="text-xs font-medium text-[#192d27]">
                      {formatDateId(order.date)}
                    </div>
                    <div className="text-[11px] font-mono text-[#7c8b84]">{order.time}</div>
                  </td>
                  <td className="py-3.5 px-3 font-medium text-[#192d27]">
                    {order.customer || 'Pelanggan umum'}
                  </td>
                  <td className="py-3.5 px-3 text-[#53635a] max-w-[260px] truncate">
                    {order.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold text-[#192d27] tabular-nums">
                    {formatRupiah(order.total)}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`text-xs font-semibold ${
                        order.method === 'QRIS' ? 'text-[#a86a1d]' : 'text-[#1c6b4c]'
                      }`}
                    >
                      {order.method}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">{renderStatusLabel(order.status)}</td>
                  <td className="py-3.5 pl-3">
                    <select
                      aria-label={`Ubah status pesanan ${order.customer || order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        onUpdateStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="border border-[#e3eae5] rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-white text-[#192d27] focus:border-[#74b38c] focus:outline-none"
                    >
                      <option value="Baru">Baru</option>
                      <option value="Diproses">Diproses</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-12 text-center">
          <p className="text-sm text-[#7c8b84]">Belum ada pesanan untuk status ini.</p>
          <button
            type="button"
            onClick={() => onNavigate('kasir')}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#edf5ef] hover:bg-[#dfeee4] text-[#1c6b4c] px-4 py-2 text-xs font-bold transition-colors"
          >
            Buat transaksi baru
          </button>
        </div>
      )}
    </section>
  );
};
