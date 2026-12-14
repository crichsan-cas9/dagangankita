import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#24463a] hover:bg-[#2d5748] text-[#d5eadc] border border-[#355d4e] px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Pasang Aplikasi</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#24463a] hover:bg-[#2d5748] text-[#d5eadc] border border-[#355d4e] px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>Pasang di iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#10251d]/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-[#192d27]">
              <div className="flex items-center justify-between gap-3">
                <h3 id="ios-install-title" className="text-base font-extrabold">
                  Pasang DAGANGKU di iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 rounded-lg bg-[#f1f5f2] hover:bg-[#e5ede8] grid place-items-center text-[#53635a]"
                  aria-label="Tutup panduan"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-[#53635a] list-decimal list-inside">
                <li>
                  Ketuk tombol <strong className="text-[#192d27]">Bagikan (Share)</strong> di bilah Safari.
                </li>
                <li>
                  Gulir ke bawah dan pilih{' '}
                  <strong className="text-[#192d27]">Tambahkan ke Layar Utama</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-[#1c6b4c] hover:bg-[#15563c] py-2.5 text-xs font-bold text-white transition-colors"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
