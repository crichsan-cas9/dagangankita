import React from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Clock,
  LayoutGrid,
  ListChecks,
  Plus,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { PageId } from '../types/pos';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  activePage: PageId;
  activeOrdersCount: number;
  mobileOpen: boolean;
  onSelectPage: (page: PageId) => void;
  onCloseMobile: () => void;
}

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  activeOrdersCount,
  mobileOpen,
  onSelectPage,
  onCloseMobile,
}) => {
  const mainNav: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutGrid className="w-4 h-4 shrink-0" /> },
    { id: 'kasir', label: 'Kasir / Penjualan', icon: <Plus className="w-4 h-4 shrink-0" /> },
    {
      id: 'pesanan',
      label: 'Pesanan',
      icon: <ListChecks className="w-4 h-4 shrink-0" />,
      badge: activeOrdersCount,
    },
    { id: 'produk', label: 'Menu Produk', icon: <UtensilsCrossed className="w-4 h-4 shrink-0" /> },
  ];

  const financeNav: NavItem[] = [
    { id: 'pengeluaran', label: 'Pengeluaran', icon: <ArrowUpRight className="w-4 h-4 shrink-0" /> },
    { id: 'laporan', label: 'Laporan', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
    { id: 'riwayat', label: 'Riwayat Transaksi', icon: <Clock className="w-4 h-4 shrink-0" /> },
  ];

  const renderNavButton = (item: NavItem) => {
    const isActive = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectPage(item.id);
          onCloseMobile();
        }}
        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-[13px] font-medium transition-colors text-left whitespace-nowrap ${
          isActive
            ? 'bg-[#24463a] text-white shadow-[inset_3px_0_0_#9ed8b2]'
            : 'text-[#b9c9c1] hover:bg-[#24463a]/70 hover:text-white'
        }`}
      >
        {item.icon}
        <span className="flex-1 truncate">{item.label}</span>
        {typeof item.badge === 'number' && (
          <span className="tabular-nums text-[11px] font-bold bg-[#3b6754] text-white rounded-md px-2 py-0.5 leading-none">
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#10251d]/60 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[248px] bg-[#132b25] text-white px-4 py-6 flex flex-col shrink-0 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2 pb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[13px] bg-[#b8e4c8] text-[#173b2b] grid place-items-center font-extrabold text-[22px] font-display shrink-0">
              D
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-[15px] tracking-[0.06em] text-white leading-tight">
                DAGANGKU
              </div>
              <div className="text-[10px] tracking-[0.12em] text-[#9fb4a9] mt-0.5">
                POS · Food & Drink
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden w-8 h-8 rounded-lg bg-[#24463a] text-[#d5eadc] grid place-items-center"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto" aria-label="Navigasi utama">
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold tracking-[0.14em] text-[#82998e]">
              Menu Utama
            </div>
            <div className="space-y-1">{mainNav.map(renderNavButton)}</div>
          </div>

          <div>
            <div className="px-3 pb-2 text-[10px] font-bold tracking-[0.14em] text-[#82998e]">
              Keuangan
            </div>
            <div className="space-y-1">{financeNav.map(renderNavButton)}</div>
          </div>
        </nav>

        <div className="mt-auto pt-4 space-y-3 border-t border-[#2a453b]">
          <PWAInstallButton />
          <div className="flex items-center gap-3 px-2 pt-1">
            <div className="w-8 h-8 rounded-full bg-[#d5eadc] text-[#244b37] grid place-items-center font-extrabold text-xs shrink-0">
              P
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">Pemilik Usaha</div>
              <div className="text-[11px] text-[#9fb4a9]">Administrator</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
