import React, { useMemo, useState } from 'react';
import { Banknote, Minus, Plus, QrCode, Search, Trash2 } from 'lucide-react';
import type { CartItem, PaymentMethod, Product, ProductCategory } from '../types/pos';
import { formatRupiah, sumBy } from '../utils/format';
import { Modal } from './Modal';

interface KasirPageProps {
  products: Product[];
  onRecordSale: (params: {
    items: CartItem[];
    customer: string;
    method: PaymentMethod;
    received: number;
  }) => void | Promise<string | null>;
  onToast: (message: string) => void;
}

export const KasirPage: React.FC<KasirPageProps> = ({
  products,
  onRecordSale,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | ProductCategory>('Semua');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Tunai');
  const [cashReceivedInput, setCashReceivedInput] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(q);
      const matchCategory = categoryFilter === 'Semua' || p.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [products, search, categoryFilter]);

  const cartQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    cart.forEach((item) => map.set(item.id, item.qty));
    return map;
  }, [cart]);

  const totalAmount = useMemo(() => sumBy(cart, (item) => item.price * item.qty), [cart]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const openCheckout = () => {
    if (cart.length === 0) return;
    setPaymentMethod('Tunai');
    setCashReceivedInput(String(totalAmount));
    setCheckoutOpen(true);
  };

  const cashReceived = Number(cashReceivedInput || 0);
  const changeAmount = Math.max(0, cashReceived - totalAmount);

  const handleConfirmPayment = async () => {
    if (paymentMethod === 'Tunai' && cashReceived < totalAmount) {
      onToast('Uang diterima belum mencukupi');
      return;
    }

    const result = await onRecordSale({
      items: cart,
      customer: customerName,
      method: paymentMethod,
      received: paymentMethod === 'Tunai' ? cashReceived : totalAmount,
    });
    if (result === null) {
      onToast('Transaksi gagal disimpan. Periksa koneksi backend.');
      return;
    }

    setCart([]);
    setCustomerName('');
    setCheckoutOpen(false);
    onToast('Pembayaran berhasil dicatat');
  };

  const categories: ('Semua' | ProductCategory)[] = ['Semua', 'Makanan', 'Minuman', 'Lainnya'];

  const quickAmounts = useMemo(() => {
    const candidates = [totalAmount, 20000, 50000, 100000].filter(
      (val, idx, arr) => val >= totalAmount && arr.indexOf(val) === idx
    );
    return candidates;
  }, [totalAmount]);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 xl:col-span-8 bg-white border border-[#e8eeea] rounded-2xl p-5 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h3 className="text-[15px] font-extrabold text-[#192d27]">Pilih menu</h3>
              <p className="text-xs text-[#7c8b84] mt-0.5">
                Ketuk produk untuk menambahkan ke pesanan pelanggan
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-[#f2f6f4] rounded-lg self-start">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === cat
                      ? 'bg-white text-[#192d27] shadow-xs'
                      : 'text-[#65756c] hover:text-[#192d27]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mb-4">
            <Search className="w-4 h-4 text-[#7c8b84] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama makanan atau minuman..."
              className="w-full border border-[#e3eae5] rounded-xl pl-10 pr-4 py-2.5 text-sm bg-white text-[#192d27] placeholder:text-[#91a098] focus:border-[#74b38c] focus:outline-none"
            />
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredProducts.map((product) => {
                const inCartQty = cartQtyMap.get(product.id) || 0;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => addToCart(product)}
                    className={`relative border rounded-xl p-3.5 text-left transition-all duration-150 hover:-translate-y-0.5 ${
                      inCartQty > 0
                        ? 'border-[#1c6b4c] bg-[#f4faf6]'
                        : 'border-[#e8eeea] bg-white hover:border-[#8dbda0]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <span className="w-10 h-10 rounded-xl bg-[#f2f7f3] grid place-items-center text-xl shrink-0">
                        {product.emoji || '🍽️'}
                      </span>
                      {inCartQty > 0 && (
                        <span className="tabular-nums text-[11px] font-extrabold text-[#1c6b4c] bg-[#dceee2] rounded-md px-2 py-0.5">
                          ×{inCartQty}
                        </span>
                      )}
                    </div>
                    <div className="text-[13px] font-bold text-[#192d27] leading-snug truncate">
                      {product.name}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="text-[11px] text-[#7c8b84]">{product.category}</span>
                      <span className="text-xs font-extrabold text-[#1c6b4c] tabular-nums">
                        {formatRupiah(product.price)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[#7c8b84]">
              Produk tidak ditemukan.
            </div>
          )}
        </section>

        <section className="lg:col-span-5 xl:col-span-4 bg-white border border-[#e8eeea] rounded-2xl p-5 lg:sticky lg:top-6 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-[15px] font-extrabold text-[#192d27]">Pesanan saat ini</h3>
              <p className="text-xs text-[#7c8b84] mt-0.5">Ringkasan belanja pelanggan</p>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#bd5a4b] hover:text-[#9c4234] whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan</span>
              </button>
            )}
          </div>

          <label className="block text-[11px] font-bold text-[#65756c] mb-1.5">
            Nama pelanggan (opsional)
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Contoh: Meja 2 / Budi"
            className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm bg-white text-[#192d27] placeholder:text-[#91a098] focus:border-[#74b38c] focus:outline-none"
          />

          <div className="min-h-[190px] max-h-[340px] overflow-y-auto my-4 divide-y divide-[#eff2f0]">
            {cart.length > 0 ? (
              cart.map((item) => (
                <div key={item.id} className="py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-bold text-[#192d27] truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[#7c8b84] tabular-nums mt-0.5">
                      {formatRupiah(item.price)} / item
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, -1)}
                      aria-label={`Kurangi ${item.name}`}
                      className="w-7 h-7 rounded-lg border border-[#e3eae5] bg-[#f8faf8] hover:bg-[#edf5ef] grid place-items-center text-[#192d27]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, 1)}
                      aria-label={`Tambah ${item.name}`}
                      className="w-7 h-7 rounded-lg border border-[#e3eae5] bg-[#f8faf8] hover:bg-[#edf5ef] grid place-items-center text-[#192d27]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right text-[13px] font-bold text-[#192d27] tabular-nums min-w-[74px]">
                    {formatRupiah(item.price * item.qty)}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-14 text-center text-sm text-[#91a098]">
                Keranjang masih kosong.
              </div>
            )}
          </div>

          <div className="border-t border-[#e8eeea] pt-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#65756c]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#192d27] tabular-nums">
                {formatRupiah(totalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#192d27]">Total pembayaran</span>
              <strong className="text-xl font-extrabold font-display text-[#1c6b4c] tabular-nums">
                {formatRupiah(totalAmount)}
              </strong>
            </div>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={openCheckout}
              className="w-full mt-2 rounded-xl bg-[#1c6b4c] hover:bg-[#15563c] disabled:opacity-40 disabled:cursor-not-allowed text-white py-3 px-4 text-xs font-bold transition-colors whitespace-nowrap"
            >
              Proses pembayaran →
            </button>
          </div>
        </section>
      </div>

      <Modal
        open={checkoutOpen}
        title="Pembayaran transaksi"
        onClose={() => setCheckoutOpen(false)}
      >
        <div>
          <div className="text-xs text-[#65756c]">Total yang harus dibayar</div>
          <div className="mt-1 mb-5 text-3xl font-extrabold font-display text-[#1c6b4c] tabular-nums">
            {formatRupiah(totalAmount)}
          </div>

          <div className="text-[11px] font-bold text-[#65756c] mb-2">
            Pilih metode pembayaran
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setPaymentMethod('Tunai')}
              className={`rounded-xl p-3.5 text-left border transition-colors ${
                paymentMethod === 'Tunai'
                  ? 'border-2 border-[#1c6b4c] bg-[#f1f8f3]'
                  : 'border-[#e8eeea] bg-white hover:bg-[#f9fbf9]'
              }`}
            >
              <div className="flex items-center gap-2 text-[13px] font-bold text-[#192d27]">
                <Banknote className="w-4 h-4 text-[#1c6b4c]" />
                <span>Tunai</span>
              </div>
              <div className="text-[11px] text-[#7c8b84] mt-1">Bayar langsung</div>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('QRIS')}
              className={`rounded-xl p-3.5 text-left border transition-colors ${
                paymentMethod === 'QRIS'
                  ? 'border-2 border-[#1c6b4c] bg-[#f1f8f3]'
                  : 'border-[#e8eeea] bg-white hover:bg-[#f9fbf9]'
              }`}
            >
              <div className="flex items-center gap-2 text-[13px] font-bold text-[#192d27]">
                <QrCode className="w-4 h-4 text-[#a86a1d]" />
                <span>QRIS</span>
              </div>
              <div className="text-[11px] text-[#7c8b84] mt-1">Konfirmasi manual</div>
            </button>
          </div>

          {paymentMethod === 'Tunai' ? (
            <div className="mt-4 space-y-2.5">
              <label className="block text-[11px] font-bold text-[#65756c]">
                Uang diterima (Rp)
              </label>
              <input
                type="number"
                min={totalAmount}
                value={cashReceivedInput}
                onChange={(e) => setCashReceivedInput(e.target.value)}
                className="w-full border border-[#e3eae5] rounded-xl px-3.5 py-2.5 text-sm font-bold tabular-nums text-[#192d27] focus:border-[#74b38c] focus:outline-none"
              />

              <div className="flex flex-wrap gap-1.5">
                {quickAmounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCashReceivedInput(String(amt))}
                    className="px-2.5 py-1.5 rounded-lg border border-[#e3eae5] bg-[#f8faf8] hover:bg-[#edf5ef] text-[11px] font-semibold text-[#192d27] tabular-nums"
                  >
                    {amt === totalAmount ? 'Uang pas' : formatRupiah(amt)}
                  </button>
                ))}
              </div>

              <div className="pt-1 flex items-center justify-between text-xs font-bold">
                <span className="text-[#65756c]">Kembalian</span>
                <span
                  className={`tabular-nums text-sm ${
                    cashReceived < totalAmount ? 'text-[#bd5a4b]' : 'text-[#1c6b4c]'
                  }`}
                >
                  {cashReceived < totalAmount
                    ? 'Uang belum cukup'
                    : formatRupiah(changeAmount)}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl bg-[#fff7e9] border border-[#f5e3c1] p-3.5 text-xs text-[#855b22] leading-relaxed">
              Pastikan pelanggan telah membayar melalui QRIS pada aplikasi merchant Anda.
              Transaksi akan dicatat setelah Anda mengonfirmasi pembayaran.
            </div>
          )}

          <div className="mt-6 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              className="flex-1 rounded-xl bg-[#edf4ef] hover:bg-[#e1ede5] text-[#286448] py-3 px-4 text-xs font-bold transition-colors whitespace-nowrap"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmPayment}
              className="flex-1 rounded-xl bg-[#1c6b4c] hover:bg-[#15563c] text-white py-3 px-4 text-xs font-bold transition-colors whitespace-nowrap"
            >
              Konfirmasi pembayaran
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};
