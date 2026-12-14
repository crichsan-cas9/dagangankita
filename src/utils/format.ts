import type { Expense, Sale } from '../types/pos';

export function formatRupiah(value: number | string | undefined | null): string {
  return 'Rp' + Number(value || 0).toLocaleString('id-ID');
}

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysAgoIso(days: number): string {
  const now = new Date();
  now.setDate(now.getDate() - days);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMonthStartIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}-01`;
}

export function formatDateId(dateIso: string): string {
  if (!dateIso) return '-';
  const parsed = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateIso;
  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTodayLong(): string {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function createId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function sumBy<T>(items: T[], selector: (item: T) => number): number {
  return items.reduce((acc, item) => acc + selector(item), 0);
}

export function exportReportCsv(
  sales: Sale[],
  expenses: Expense[],
  start: string,
  end: string
): void {
  const rows: (string | number)[][] = [
    ['Jenis', 'Tanggal', 'Keterangan', 'Metode/Kategori', 'Nominal'],
  ];

  sales
    .filter((x) => x.date >= start && x.date <= end)
    .forEach((s) => {
      rows.push([
        'Penjualan',
        s.date,
        s.customer || 'Pelanggan umum',
        s.method,
        s.total,
      ]);
    });

  expenses
    .filter((x) => x.date >= start && x.date <= end)
    .forEach((e) => {
      rows.push(['Pengeluaran', e.date, e.name, e.category, e.amount]);
    });

  const csv = rows
    .map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(';'))
    .join('\n');

  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `laporan-dagangku-${start}-sd-${end}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
