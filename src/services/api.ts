import type { DagangkuDB } from '../types/pos';

type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string };
type JsonpWindow = Window & Record<string, unknown>;

const ENDPOINT_KEY = 'dagangku_pos_gas_web_app_url';
export function getGasEndpoint(): string {
  try { return window.localStorage.getItem(ENDPOINT_KEY) || ''; } catch { return ''; }
}
export function saveGasEndpoint(url: string): void {
  window.localStorage.setItem(ENDPOINT_KEY, url.trim());
}

/**
 * Komunikasi langsung browser -> Google Apps Script menggunakan JSONP,
 * mengikuti pola koneksi aplikasi laporan keuangan Damai IV.
 * Tidak menggunakan fetch POST, Vercel API proxy, atau CORS preflight.
 */
function jsonp<T>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  return new Promise((resolve, reject) => {
    const endpoint = getGasEndpoint().trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(endpoint)) {
      reject(new Error('URL Web App Google Apps Script belum diatur. Buka tombol Pengaturan Koneksi dan masukkan URL deployment yang berakhiran /exec.'));
      return;
    }

    const callbackName = `dagangku_jsonp_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement('script');
    const globalWindow = window as JsonpWindow;
    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timeout);
      delete globalWindow[callbackName];
      script.onerror = null;
      script.remove();
    };
    const finishError = (message: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(message));
    };
    const timeout = window.setTimeout(() => {
      finishError('Waktu koneksi ke Google Apps Script habis. Periksa URL deployment, akses Anyone, dan koneksi internet.');
    }, 25000);

    globalWindow[callbackName] = (response: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      const result = response as ApiResponse<T>;
      if (!result || typeof result !== 'object' || typeof result.ok !== 'boolean') {
        reject(new Error('Respons Google Apps Script tidak sesuai format API DAGANGKU POS.'));
        return;
      }
      if (!result.ok) {
        reject(new Error(result.error || 'Google Apps Script mengembalikan kesalahan.'));
        return;
      }
      resolve(result.data);
    };

    const params = new URLSearchParams({
      action,
      payload: JSON.stringify(payload),
      callback: callbackName,
      _: String(Date.now()),
    });
    const requestUrl = `${endpoint}?${params.toString()}`;
    // Apps Script JSONP mengirim payload melalui query string. Batasi panjang
    // agar browser/proxy tidak memotong URL dan menghasilkan respons HTML error.
    if (requestUrl.length > 7000) {
      finishError('Data terlalu besar untuk dikirim melalui JSONP. Untuk pemulihan database besar, gunakan file cadangan yang lebih kecil atau mekanisme impor bertahap.');
      return;
    }
    script.async = true;
    script.src = requestUrl;
    script.onerror = () => finishError('Tidak dapat memuat respons Google Apps Script. Periksa deployment Web App dan pastikan aksesnya Anyone.');
    document.head.appendChild(script);
  });
}

export const dagangkuApi = {
  ping: () => jsonp<{ message: string; serverTime: string }>('ping'),
  getData: () => jsonp<DagangkuDB>('getData'),
  saveProduct: (product: unknown) => jsonp<void>('saveProduct', { product }),
  deleteProduct: (id: string) => jsonp<void>('deleteProduct', { id }),
  recordSale: (sale: unknown, order: unknown) => jsonp<void>('recordSale', { sale, order }),
  updateOrderStatus: (orderId: string, status: string) =>
    jsonp<void>('updateOrderStatus', { orderId, status }),
  addExpense: (expense: unknown) => jsonp<void>('addExpense', { expense }),
  deleteExpense: (id: string) => jsonp<void>('deleteExpense', { id }),
  restoreDatabase: (db: DagangkuDB) => jsonp<void>('restoreDatabase', { db }),
};
