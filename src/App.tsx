import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Menu } from 'lucide-react';
import { DashboardPage } from './components/DashboardPage';
import { KasirPage } from './components/KasirPage';
import { LaporanPage } from './components/LaporanPage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PengeluaranPage } from './components/PengeluaranPage';
import { PesananPage } from './components/PesananPage';
import { ProdukPage } from './components/ProdukPage';
import { RiwayatPage } from './components/RiwayatPage';
import { Sidebar } from './components/Sidebar';
import { useDagangkuStore } from './hooks/useDagangkuStore';
import type { PageId } from './types/pos';
import { formatTodayLong } from './utils/format';
import { dagangkuApi } from './services/api';

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  kasir: 'Kasir / Penjualan',
  pesanan: 'Daftar Pesanan',
  produk: 'Menu Produk',
  pengeluaran: 'Pengeluaran',
  laporan: 'Laporan Keuangan',
  riwayat: 'Riwayat Transaksi',
};

export function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const {
    db,
    loading,
    error,
    refresh,
    saveProduct,
    deleteProduct,
    recordSale,
    updateOrderStatus,
    editOrder,
    addExpense,
    deleteExpense,
    restoreDatabase,
  } = useDagangkuStore();

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeOrdersCount = db.orders.filter((o) => o.status !== 'Selesai' && o.status !== 'Dibatalkan').length;
  const todayLabel = formatTodayLong();

  return (
    <div className="min-h-screen flex bg-[#f5f8f6] text-[#192d27]">
      <Sidebar
        activePage={activePage}
        activeOrdersCount={activeOrdersCount}
        mobileOpen={mobileMenuOpen}
        onSelectPage={setActivePage}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="flex-1 min-w-0 px-4 py-5 sm:px-7 sm:py-7 lg:px-9 max-w-[1440px] mx-auto flex flex-col">
        <header className="flex items-center justify-between gap-4 mb-6">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#1c6b4c]">
              Sistem Kasir Usaha
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#192d27] mt-1 truncate">
              {PAGE_TITLES[activePage]}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#60736a]">
              <Calendar className="w-3.5 h-3.5 text-[#1c6b4c] shrink-0" />
              <span className="whitespace-nowrap">{todayLabel}</span>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-10 h-10 rounded-xl border border-[#e8eeea] bg-white grid place-items-center text-[#192d27]"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex flex-wrap items-center justify-between gap-2">
            <span><strong>Koneksi backend bermasalah:</strong> {error}</span>
            <button type="button" onClick={() => void refresh()} className="font-bold underline">Coba lagi</button>
          </div>
        )}
        {loading && db.products.length === 0 && !error && (
          <div className="mb-4 rounded-xl border border-[#e8eeea] bg-white px-4 py-3 text-xs text-[#60736a]">Menghubungkan ke Google Sheets…</div>
        )}

        <div className="flex-1">
          {activePage === 'dashboard' && (
            <DashboardPage
              sales={db.sales}
              expenses={db.expenses}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'kasir' && (
            <KasirPage
              products={db.products}
              onRecordSale={recordSale}
              onToast={showToast}
            />
          )}

          {activePage === 'pesanan' && (
            <PesananPage
              orders={db.orders}
              onUpdateStatus={updateOrderStatus}
              onEditOrder={editOrder}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'produk' && (
            <ProdukPage
              products={db.products}
              onSaveProduct={saveProduct}
              onDeleteProduct={deleteProduct}
              onToast={showToast}
            />
          )}

          {activePage === 'pengeluaran' && (
            <PengeluaranPage
              expenses={db.expenses}
              onAddExpense={addExpense}
              onDeleteExpense={deleteExpense}
              onToast={showToast}
            />
          )}

          {activePage === 'laporan' && (
            <LaporanPage
              db={db}
              sales={db.sales}
              expenses={db.expenses}
              onRestoreDatabase={restoreDatabase}
              onToast={showToast}
            />
          )}

          {activePage === 'riwayat' && <RiwayatPage sales={db.sales} />}
        </div>

        <footer className="pt-8 pb-2 text-[11px] text-[#7c8b84] flex flex-wrap items-center gap-2">
          <span>© 2026 DAGANGKU POS</span>
          <span aria-hidden="true">·</span>
          <span>Database tersimpan di Google Sheets</span>
        </footer>
      </main>

      <OfflineIndicator />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-[#173b2d] text-white px-4 py-2.5 text-xs font-semibold shadow-xl whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
