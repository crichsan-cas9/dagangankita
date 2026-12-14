import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { Expense, ExpenseCategory } from '../types/pos';
import { formatDateId, formatRupiah, getTodayIso } from '../utils/format';
import { Modal } from './Modal';

interface PengeluaranPageProps {
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
  onToast: (message: string) => void;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Bahan baku',
  'Minuman',
  'Kemasan',
  'Perlengkapan',
  'Transportasi',
  'Lainnya',
];

export const PengeluaranPage: React.FC<PengeluaranPageProps> = ({
  expenses,
  onAddExpense,
  onDeleteExpense,
  onToast,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Bahan baku');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayIso);
  const [note, setNote] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!name.trim() || Number.isNaN(numericAmount) || numericAmount <= 0 || !date) {
      onToast('Lengkapi data pengeluaran dengan benar');
      return;
    }

    onAddExpense({
      name: name.trim(),
      category,
      amount: numericAmount,
      date,
      note: note.trim(),
    });

    setName('');
    setCategory('Bahan baku');
    setAmount('');
    setDate(getTodayIso());
    setNote('');
    onToast('Pengeluaran berhasil dicatat');
  };

  const recentExpenses = [...expenses].reverse().slice(0, 30);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
          <div className="mb-4">
            <h3 className="text-[15px] font-extrabold text-[#192d27]">Catat pengeluaran</h3>
            <p className="text-xs text-[#7c8b84] mt-0.5">
              Misalnya membeli bahan atau barang yang habis saat berdagang.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
                Nama pengeluaran
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Beli gula dan gelas plastik"
                className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm text-[#192d27] placeholder:text-[#91a098] focus:border-[#74b38c] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm text-[#192d27] bg-white focus:border-[#74b38c] focus:outline-none"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Contoh: 50000"
                  className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm tabular-nums text-[#192d27] placeholder:text-[#91a098] focus:border-[#74b38c] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
                  Tanggal
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm tabular-nums text-[#192d27] bg-white focus:border-[#74b38c] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
                Catatan (opsional)
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Catatan tambahan..."
                className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm text-[#192d27] placeholder:text-[#91a098] resize-y focus:border-[#74b38c] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#1c6b4c] hover:bg-[#15563c] text-white py-3 px-4 text-xs font-bold transition-colors"
            >
              Simpan pengeluaran
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
          <div className="mb-4">
            <h3 className="text-[15px] font-extrabold text-[#192d27]">Pengeluaran terbaru</h3>
            <p className="text-xs text-[#7c8b84] mt-0.5">Daftar biaya usaha yang dicatat</p>
          </div>

          {recentExpenses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse whitespace-nowrap">
                <thead>
                  <tr className="border-b border-[#e8eeea] text-left text-[11px] font-bold tracking-wider text-[#7c8b84]">
                    <th className="py-3 pr-3">Tanggal</th>
                    <th className="py-3 px-3">Keterangan</th>
                    <th className="py-3 px-3">Kategori</th>
                    <th className="py-3 px-3 text-right">Nominal</th>
                    <th className="py-3 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f3f1] text-[13px]">
                  {recentExpenses.map((expense) => (
                    <tr key={expense.id} className="hover:bg-[#f8fbf9] transition-colors">
                      <td className="py-3.5 pr-3 text-xs text-[#65756c] tabular-nums">
                        {formatDateId(expense.date)}
                      </td>
                      <td className="py-3.5 px-3 max-w-[240px]">
                        <div className="font-bold text-[#192d27] truncate">{expense.name}</div>
                        {expense.note && (
                          <div className="text-[11px] text-[#7c8b84] truncate">
                            {expense.note}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-[#53635a]">{expense.category}</td>
                      <td className="py-3.5 px-3 text-right font-bold text-[#192d27] tabular-nums">
                        {formatRupiah(expense.amount)}
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(expense)}
                          aria-label={`Hapus pengeluaran ${expense.name}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#bd5a4b] hover:text-[#9c4234]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-14 text-center text-sm text-[#7c8b84]">
              Belum ada pengeluaran tercatat.
            </div>
          )}
        </section>
      </div>

      <Modal
        open={!!deleteTarget}
        title="Hapus pengeluaran"
        onClose={() => setDeleteTarget(null)}
        maxWidthClass="max-w-[380px]"
      >
        <p className="text-sm text-[#53635a] leading-relaxed">
          Hapus catatan pengeluaran{' '}
          <strong className="text-[#192d27]">{deleteTarget?.name}</strong> senilai{' '}
          <strong className="text-[#192d27] tabular-nums">
            {formatRupiah(deleteTarget?.amount)}
          </strong>
          ?
        </p>
        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="flex-1 rounded-xl bg-[#edf4ef] hover:bg-[#e1ede5] text-[#286448] py-2.5 px-4 text-xs font-bold transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              if (!deleteTarget) return;
              onDeleteExpense(deleteTarget.id);
              setDeleteTarget(null);
              onToast('Pengeluaran dihapus');
            }}
            className="flex-1 rounded-xl bg-[#bd5a4b] hover:bg-[#a34a3c] text-white py-2.5 px-4 text-xs font-bold transition-colors"
          >
            Ya, hapus
          </button>
        </div>
      </Modal>
    </>
  );
};
