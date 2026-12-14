import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Menu, Settings, X, CheckCircle2, Loader2 } from 'lucide-react';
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
import { dagangkuApi, getGasEndpoint, saveGasEndpoint } from './services/api';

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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [endpointInput, setEndpointInput] = useState(() => getGasEndpoint());
  const [testingEndpoint, setTestingEndpoint] = useState(false);
  const [endpointFeedback, setEndpointFeedback] = useState<string | null>(null);

  const {
    db,
    loading,
    error,
    refresh,
    saveProduct,
    deleteProduct,
    recordSale,
    updateOrderStatus,
    addExpense,
    deleteExpense,
    restoreDatabase,
  } = useDagangkuStore();

  const testAndSaveEndpoint = async () => {
    const url = endpointInput.trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(url)) {
      setEndpointFeedback('URL tidak valid. Gunakan URL Web App Apps Script yang berakhiran /exec.');
      return;
    }
    setTestingEndpoint(true);
    setEndpointFeedback(null);
    saveGasEndpoint(url);
    try {
      await dagangkuApi.ping();
      setEndpointFeedback('Koneksi berhasil! Endpoint DAGANGKU POS terhubung.');
      setSettingsOpen(false);
      window.location.reload();
    } catch (e) {
      setEndpointFeedback(e instanceof Error ? e.message : 'Tes koneksi gagal.');
    } finally { setTestingEndpoint(false); }
  };


  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeOrdersCount = db.orders.filter((o) => o.status !== 'Selesai').length;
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
              onClick={() => { setEndpointInput(getGasEndpoint()); setEndpointFeedback(null); setSettingsOpen(true); }}
              aria-label="Pengaturan koneksi backend"
              title="Pengaturan koneksi"
              className="w-10 h-10 rounded-xl border border-[#e8eeea] bg-white grid place-items-center text-[#315b49]"
            >
              <Settings className="w-4 h-4" />
            </button>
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
            <div className="flex items-center gap-3"><button type="button" onClick={() => { setEndpointInput(getGasEndpoint()); setEndpointFeedback(null); setSettingsOpen(true); }} className="font-bold underline">Atur URL</button><button type="button" onClick={() => void refresh()} className="font-bold underline">Coba lagi</button></div>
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

      {settingsOpen && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="connection-title">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-[#e8eeea] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div><div className="text-[11px] font-extrabold tracking-widest text-[#1c6b4c] uppercase">Konfigurasi backend</div><h2 id="connection-title" className="text-lg font-extrabold mt-1">Pengaturan Koneksi Google Sheets</h2><p className="text-xs text-[#718078] mt-1">Masukkan URL Web App Apps Script untuk menghubungkan perangkat ini ke database DAGANGKU POS.</p></div>
              <button type="button" onClick={() => setSettingsOpen(false)} aria-label="Tutup" className="w-8 h-8 grid place-items-center rounded-lg hover:bg-[#f1f5f2]"><X className="w-4 h-4" /></button>
            </div>
            <label htmlFor="gas-endpoint" className="block text-xs font-bold mb-2">URL Web App Google Apps Script</label>
            <input id="gas-endpoint" type="url" value={endpointInput} onChange={(e) => setEndpointInput(e.target.value)} placeholder="https://script.google.com/macros/s/...../exec" className="w-full rounded-xl border border-[#dce6df] px-3 py-3 text-xs outline-none focus:border-[#1c6b4c] focus:ring-2 focus:ring-[#1c6b4c]/10" />
            <p className="text-[11px] text-[#7c8b84] mt-2">URL disimpan di browser/perangkat ini. Masukkan URL yang sama pada perangkat lain agar semuanya memakai spreadsheet yang sama.</p>
            {endpointFeedback && <div role="status" className={`mt-4 rounded-xl px-3 py-2.5 text-xs ${endpointFeedback.startsWith('Koneksi berhasil') ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'}`}>{endpointFeedback}</div>}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-5">
              <button type="button" onClick={() => setSettingsOpen(false)} className="rounded-xl border border-[#e1e9e3] px-4 py-2.5 text-xs font-bold">Batal</button>
              <button type="button" onClick={() => void testAndSaveEndpoint()} disabled={testingEndpoint} className="rounded-xl bg-[#176344] text-white px-4 py-2.5 text-xs font-bold disabled:opacity-60 flex items-center justify-center gap-2">{testingEndpoint ? <><Loader2 className="w-4 h-4 animate-spin" /> Menguji koneksi…</> : 'Tes & Simpan URL'}</button>
            </div>
          </div>
        </div>
      )}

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
