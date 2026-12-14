import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Product, ProductCategory } from '../types/pos';
import { formatRupiah } from '../utils/format';
import { Modal } from './Modal';

interface ProdukPageProps {
  products: Product[];
  onSaveProduct: (product: Omit<Product, 'id'> & { id?: string }) => void;
  onDeleteProduct: (id: string) => void;
  onToast: (message: string) => void;
}

const EMOJI_PRESETS = ['🍗', '🍜', '🍞', '🧋', '☕', '🍊', '🍚', '🍰', '🥟', '🥤'];

export const ProdukPage: React.FC<ProdukPageProps> = ({
  products,
  onSaveProduct,
  onDeleteProduct,
  onToast,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Makanan');
  const [price, setPrice] = useState('');
  const [emoji, setEmoji] = useState('🍽️');

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Makanan');
    setPrice('');
    setEmoji('🍽️');
    setFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price));
    setEmoji(product.emoji || '🍽️');
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      onToast('Lengkapi nama dan harga produk');
      return;
    }

    onSaveProduct({
      id: editingProduct?.id,
      name: name.trim(),
      category,
      price: numericPrice,
      emoji: emoji.trim() || '🍽️',
    });

    setFormOpen(false);
    onToast('Menu berhasil disimpan');
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onDeleteProduct(deleteTarget.id);
    setDeleteTarget(null);
    onToast('Produk dihapus');
  };

  return (
    <>
      <section className="bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h3 className="text-[15px] font-extrabold text-[#192d27]">Menu produk</h3>
            <p className="text-xs text-[#7c8b84] mt-0.5">
              Kelola daftar makanan dan minuman. Tidak ada penghitungan stok.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1c6b4c] hover:bg-[#15563c] text-white px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah produk</span>
          </button>
        </div>

        {products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse whitespace-nowrap">
              <thead>
                <tr className="border-b border-[#e8eeea] text-left text-[11px] font-bold tracking-wider text-[#7c8b84]">
                  <th className="py-3 pr-3">Produk</th>
                  <th className="py-3 px-3">Kategori</th>
                  <th className="py-3 px-3 text-right">Harga</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f3f1] text-[13px]">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-[#f8fbf9] transition-colors">
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-[#f2f7f3] grid place-items-center text-base shrink-0">
                          {product.emoji || '🍽️'}
                        </span>
                        <span className="font-bold text-[#192d27]">{product.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-[#53635a]">{product.category}</td>
                    <td className="py-3.5 px-3 text-right font-bold text-[#192d27] tabular-nums">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#1c6b4c] hover:text-[#15563c]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#bd5a4b] hover:text-[#9c4234]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <p className="text-sm text-[#7c8b84]">Belum ada produk terdaftar.</p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#edf5ef] hover:bg-[#dfeee4] text-[#1c6b4c] px-4 py-2 text-xs font-bold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah produk pertama</span>
            </button>
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        title={editingProduct ? 'Edit produk' : 'Tambah produk'}
        onClose={() => setFormOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
              Nama produk
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama makanan/minuman"
              className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm text-[#192d27] focus:border-[#74b38c] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm text-[#192d27] bg-white focus:border-[#74b38c] focus:outline-none"
            >
              <option value="Makanan">Makanan</option>
              <option value="Minuman">Minuman</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
              Harga jual (Rp)
            </label>
            <input
              type="number"
              min={1}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Contoh: 15000"
              className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm tabular-nums text-[#192d27] focus:border-[#74b38c] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
              Emoji menu (opsional)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {EMOJI_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setEmoji(preset)}
                  className={`w-8 h-8 rounded-lg text-base grid place-items-center border ${
                    emoji === preset
                      ? 'border-[#1c6b4c] bg-[#edf5ef]'
                      : 'border-[#e8eeea] bg-white hover:bg-[#f8faf8]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2 text-sm text-[#192d27] focus:border-[#74b38c] focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="flex-1 rounded-xl bg-[#edf4ef] hover:bg-[#e1ede5] text-[#286448] py-2.5 px-4 text-xs font-bold transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#1c6b4c] hover:bg-[#15563c] text-white py-2.5 px-4 text-xs font-bold transition-colors"
            >
              Simpan produk
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleteTarget}
        title="Hapus produk"
        onClose={() => setDeleteTarget(null)}
        maxWidthClass="max-w-[380px]"
      >
        <p className="text-sm text-[#53635a] leading-relaxed">
          Apakah Anda yakin ingin menghapus{' '}
          <strong className="text-[#192d27]">{deleteTarget?.name}</strong> dari daftar menu?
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
            onClick={confirmDelete}
            className="flex-1 rounded-xl bg-[#bd5a4b] hover:bg-[#a34a3c] text-white py-2.5 px-4 text-xs font-bold transition-colors"
          >
            Ya, hapus
          </button>
        </div>
      </Modal>
    </>
  );
};
