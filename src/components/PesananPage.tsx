import React, { useMemo, useState } from 'react';
import {
  CheckCircle2, Clock, Loader2, Pencil, Ban, X, Save, AlertTriangle,
} from 'lucide-react';
import type { Order, OrderStatus, PageId, PaymentMethod } from '../types/pos';
import { formatDateId, formatRupiah } from '../utils/format';

interface PesananPageProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => Promise<boolean> | void;
  onEditOrder: (order: Order) => Promise<boolean>;
  onNavigate: (page: PageId) => void;
}

export const PesananPage: React.FC<PesananPageProps> = ({
  orders, onUpdateStatus, onEditOrder, onNavigate,
}) => {
  const [statusFilter, setStatusFilter] = useState<'Semua' | OrderStatus>('Semua');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [draft, setDraft] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [localError, setLocalError] = useState('');

  const filteredOrders = useMemo(() => [...orders].reverse()
    .filter((order) => statusFilter === 'Semua' || order.status === statusFilter), [orders, statusFilter]);

  const filterTabs: ('Semua' | OrderStatus)[] = ['Semua', 'Baru', 'Diproses', 'Selesai', 'Dibatalkan'];

  const renderStatusLabel = (status: OrderStatus) => {
    if (status === 'Selesai') return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1c6b4c]"><CheckCircle2 className="w-3.5 h-3.5" />Selesai</span>;
    if (status === 'Dibatalkan') return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600"><Ban className="w-3.5 h-3.5" />Dibatalkan</span>;
    if (status === 'Diproses') return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#a86a1d]"><Loader2 className="w-3.5 h-3.5" />Diproses</span>;
    return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#53635a]"><Clock className="w-3.5 h-3.5" />Baru</span>;
  };

  const beginEdit = (order: Order) => {
    setLocalError('');
    setEditingOrder(order);
    setDraft({ ...order, items: order.items.map((item) => ({ ...item })) });
  };

  const changeQty = (itemId: string, raw: string) => {
    if (!draft) return;
    const qty = Math.max(1, Math.floor(Number(raw) || 1));
    const items = draft.items.map((item) => item.id === itemId ? { ...item, qty } : item);
    setDraft({ ...draft, items, total: items.reduce((sum, item) => sum + item.price * item.qty, 0) });
  };

  const saveEdit = async () => {
    if (!draft) return;
    setSaving(true); setLocalError('');
    const ok = await onEditOrder(draft);
    setSaving(false);
    if (ok) { setEditingOrder(null); setDraft(null); }
    else setLocalError('Perubahan pesanan gagal disimpan. Periksa koneksi lalu coba lagi.');
  };

  const cancelOrder = async (order: Order) => {
    const confirmed = window.confirm(`Batalkan pesanan ${order.customer || 'Pelanggan umum'} dengan total ${formatRupiah(order.total)}? Pesanan tetap tersimpan dalam riwayat dengan status Dibatalkan.`);
    if (!confirmed) return;
    setBusyId(order.id);
    await onUpdateStatus(order.id, 'Dibatalkan');
    setBusyId(null);
  };

  return (
    <section className="bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h3 className="text-[15px] font-extrabold text-[#192d27]">Daftar pesanan</h3>
          <p className="text-xs text-[#7c8b84] mt-0.5">Kelola detail, status, dan pembatalan pesanan pelanggan</p>
        </div>
        <div className="inline-flex items-center gap-1 p-1 bg-[#f2f6f4] rounded-lg self-start overflow-x-auto max-w-full">
          {filterTabs.map((tab) => <button key={tab} type="button" onClick={() => setStatusFilter(tab)} className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${statusFilter === tab ? 'bg-white text-[#192d27] shadow-xs' : 'text-[#65756c] hover:text-[#192d27]'}`}>{tab === 'Semua' ? 'Semua status' : tab}</button>)}
        </div>
      </div>

      {filteredOrders.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap">
            <thead><tr className="border-b border-[#e8eeea] text-left text-[11px] font-bold tracking-wider text-[#7c8b84]">
              <th className="py-3 pr-3">Waktu</th><th className="py-3 px-3">Pelanggan</th><th className="py-3 px-3">Pesanan</th><th className="py-3 px-3 text-right">Total</th><th className="py-3 px-3">Pembayaran</th><th className="py-3 px-3">Status</th><th className="py-3 px-3">Ubah status</th><th className="py-3 pl-3">Aksi</th>
            </tr></thead>
            <tbody className="divide-y divide-[#f0f3f1] text-[13px]">
              {filteredOrders.map((order) => {
                const locked = order.status === 'Selesai' || order.status === 'Dibatalkan';
                return <tr key={order.id} className="hover:bg-[#f8fbf9] transition-colors">
                  <td className="py-3.5 pr-3 tabular-nums"><div className="text-xs font-medium text-[#192d27]">{formatDateId(order.date)}</div><div className="text-[11px] font-mono text-[#7c8b84]">{order.time}</div></td>
                  <td className="py-3.5 px-3 font-medium text-[#192d27]">{order.customer || 'Pelanggan umum'}</td>
                  <td className="py-3.5 px-3 text-[#53635a] max-w-[260px] truncate">{order.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</td>
                  <td className="py-3.5 px-3 text-right font-bold text-[#192d27] tabular-nums">{formatRupiah(order.total)}</td>
                  <td className="py-3.5 px-3"><span className={`text-xs font-semibold ${order.method === 'QRIS' ? 'text-[#a86a1d]' : 'text-[#1c6b4c]'}`}>{order.method}</span></td>
                  <td className="py-3.5 px-3">{renderStatusLabel(order.status)}</td>
                  <td className="py-3.5 px-3"><select aria-label={`Ubah status pesanan ${order.customer || order.id}`} value={order.status} disabled={order.status === 'Dibatalkan'} onChange={(e) => void onUpdateStatus(order.id, e.target.value as OrderStatus)} className="border border-[#e3eae5] rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-white text-[#192d27] disabled:bg-[#f5f6f5] disabled:text-[#9aa59f] focus:border-[#74b38c] focus:outline-none"><option value="Baru">Baru</option><option value="Diproses">Diproses</option><option value="Selesai">Selesai</option>{order.status === 'Dibatalkan' && <option value="Dibatalkan">Dibatalkan</option>}</select></td>
                  <td className="py-3.5 pl-3"><div className="flex items-center gap-1.5">
                    <button type="button" disabled={locked || busyId === order.id} onClick={() => beginEdit(order)} title="Edit pesanan" aria-label="Edit pesanan" className="inline-flex items-center gap-1 rounded-lg border border-[#dce8df] px-2.5 py-2 text-xs font-semibold text-[#1c6b4c] hover:bg-[#edf5ef] disabled:opacity-40 disabled:cursor-not-allowed"><Pencil className="w-3.5 h-3.5"/><span>Edit</span></button>
                    <button type="button" disabled={locked || busyId === order.id} onClick={() => void cancelOrder(order)} title="Batalkan pesanan" aria-label="Batalkan pesanan" className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed">{busyId === order.id ? <Loader2 className="w-3.5 h-3.5 animate-spin"/> : <Ban className="w-3.5 h-3.5"/>}<span>Batal</span></button>
                  </div></td>
                </tr>;
              })}
            </tbody>
          </table>
        </div>
      ) : <div className="py-12 text-center"><p className="text-sm text-[#7c8b84]">Belum ada pesanan untuk status ini.</p><button type="button" onClick={() => onNavigate('kasir')} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#edf5ef] hover:bg-[#dfeee4] text-[#1c6b4c] px-4 py-2 text-xs font-bold transition-colors">Buat transaksi baru</button></div>}

      {editingOrder && draft && <div className="fixed inset-0 z-50 bg-[#10251d]/65 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Edit pesanan">
        <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl">
          <div className="flex items-center justify-between gap-3 mb-4"><div><h3 className="font-extrabold text-[#192d27]">Edit pesanan</h3><p className="text-xs text-[#7c8b84] mt-1">Perubahan juga diperbarui pada data penjualan.</p></div><button onClick={() => { setEditingOrder(null); setDraft(null); }} className="w-8 h-8 rounded-lg bg-[#f1f5f2] grid place-items-center" aria-label="Tutup"><X className="w-4 h-4"/></button></div>
          <label className="block text-xs font-bold text-[#53635a] mb-1.5">Nama pelanggan</label><input value={draft.customer} onChange={(e) => setDraft({ ...draft, customer: e.target.value })} placeholder="Pelanggan umum" className="w-full rounded-xl border border-[#dfe8e2] px-3 py-2.5 text-sm outline-none focus:border-[#74b38c] mb-4"/>
          <div className="text-xs font-bold text-[#53635a] mb-2">Item pesanan dan jumlah</div>
          <div className="space-y-2 mb-4">{draft.items.map((item) => <div key={item.id} className="flex items-center gap-3 rounded-xl bg-[#f7faf8] p-3"><div className="min-w-0 flex-1"><div className="text-sm font-semibold text-[#192d27] truncate">{item.name}</div><div className="text-xs text-[#7c8b84]">{formatRupiah(item.price)} / item</div></div><input aria-label={`Jumlah ${item.name}`} type="number" min="1" step="1" value={item.qty} onChange={(e) => changeQty(item.id, e.target.value)} className="w-20 rounded-lg border border-[#dfe8e2] px-2 py-2 text-center text-sm font-bold"/></div>)}</div>
          <label className="block text-xs font-bold text-[#53635a] mb-1.5">Metode pembayaran</label><select value={draft.method} onChange={(e) => setDraft({ ...draft, method: e.target.value as PaymentMethod })} className="w-full rounded-xl border border-[#dfe8e2] px-3 py-2.5 text-sm bg-white mb-4"><option value="Tunai">Tunai</option><option value="QRIS">QRIS</option></select>
          <div className="flex items-center justify-between rounded-xl bg-[#edf5ef] p-3 mb-4"><span className="text-sm font-semibold text-[#53635a]">Total baru</span><strong className="text-lg text-[#1c6b4c]">{formatRupiah(draft.total)}</strong></div>
          {localError && <div role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">{localError}</div>}
          <div className="flex justify-end gap-2"><button type="button" disabled={saving} onClick={() => { setEditingOrder(null); setDraft(null); }} className="rounded-xl border border-[#dfe8e2] px-4 py-2.5 text-sm font-semibold text-[#53635a]">Batal</button><button type="button" disabled={saving} onClick={() => void saveEdit()} className="inline-flex items-center gap-2 rounded-xl bg-[#1c6b4c] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4"/>}Simpan perubahan</button></div>
        </div>
      </div>}
    </section>
  );
};
