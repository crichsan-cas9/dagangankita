import type { Sale } from '../types/pos';
import { formatDateId, formatRupiah } from './format';

/** Opens a print-ready receipt. In the browser print dialog users can choose a
 * connected thermal printer or "Save as PDF". */
export function openReceipt(sale: Sale, mode: 'print' | 'pdf' = 'print'): void {
  const printWindow = window.open('', '_blank', 'width=420,height=720');
  if (!printWindow) {
    window.alert('Jendela struk diblokir browser. Izinkan pop-up untuk aplikasi ini, lalu coba lagi.');
    return;
  }

  const rows = sale.items.map((item) => `
    <div class="item">
      <div class="name">${escapeHtml(item.name)}</div>
      <div class="detail"><span>${item.qty} x ${formatRupiah(item.price)}</span><strong>${formatRupiah(item.qty * item.price)}</strong></div>
    </div>`).join('');
  const transactionNo = sale.id.slice(-7).toUpperCase();

  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Struk-${transactionNo}</title>
<style>
  *{box-sizing:border-box} body{font-family:Arial,sans-serif;color:#111;margin:0;padding:12px;font-size:12px}
  .receipt{width:100%;max-width:360px;margin:0 auto}.center{text-align:center}.brand{font-size:20px;font-weight:800;letter-spacing:1px;margin:3px 0 5px}
  .muted{color:#555;font-size:10px}.rule{border:0;border-top:1px dashed #777;margin:10px 0}.meta{display:flex;justify-content:space-between;gap:8px;margin:4px 0}.item{padding:6px 0}.name{font-weight:600;margin-bottom:4px}.detail{display:flex;justify-content:space-between;gap:10px}.total{font-size:15px;font-weight:800}.thanks{margin-top:14px;font-weight:700}
  .actions{display:flex;gap:8px;justify-content:center;margin:16px auto;max-width:360px}.actions button{border:0;border-radius:7px;padding:9px 14px;background:#1c6b4c;color:white;font-weight:700;cursor:pointer}
  @page{size:58mm auto;margin:3mm}
  @media print{body{padding:0}.receipt{max-width:none}.actions{display:none}}
</style></head><body>
<div class="receipt">
  <div class="center"><div class="brand">DAGANGKU</div><div class="muted">Terima kasih telah berbelanja</div></div>
  <hr class="rule">
  <div class="meta"><span>No. Transaksi</span><strong>#${transactionNo}</strong></div>
  <div class="meta"><span>Tanggal</span><span>${formatDateId(sale.date)} ${escapeHtml(sale.time)}</span></div>
  <div class="meta"><span>Pelanggan</span><span>${escapeHtml(sale.customer || 'Pelanggan umum')}</span></div>
  <hr class="rule">
  ${rows}
  <hr class="rule">
  <div class="meta total"><span>TOTAL</span><span>${formatRupiah(sale.total)}</span></div>
  <div class="meta"><span>Pembayaran</span><span>${escapeHtml(sale.method)}</span></div>
  ${sale.method === 'Tunai' ? `<div class="meta"><span>Uang diterima</span><span>${formatRupiah(sale.received)}</span></div><div class="meta"><span>Kembalian</span><span>${formatRupiah(sale.change)}</span></div>` : ''}
  <hr class="rule"><div class="center thanks">TERIMA KASIH</div><div class="center muted">Simpan struk ini sebagai bukti transaksi</div>
</div>
<div class="actions"><button onclick="window.print()">${mode === 'pdf' ? 'Simpan sebagai PDF' : 'Cetak struk'}</button></div>
<script>window.addEventListener('load',()=>{setTimeout(()=>window.print(),250)});</script>
</body></html>`);
  printWindow.document.close();
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char] || char);
}
