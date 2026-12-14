export type PageId =
  | 'dashboard'
  | 'kasir'
  | 'pesanan'
  | 'produk'
  | 'pengeluaran'
  | 'laporan'
  | 'riwayat';

export type ProductCategory = 'Makanan' | 'Minuman' | 'Lainnya';

export type PaymentMethod = 'Tunai' | 'QRIS';

export type OrderStatus = 'Baru' | 'Diproses' | 'Selesai' | 'Dibatalkan';

export type ExpenseCategory =
  | 'Bahan baku'
  | 'Minuman'
  | 'Kemasan'
  | 'Perlengkapan'
  | 'Transportasi'
  | 'Lainnya';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
  emoji: string;
}

export interface CartItem extends Product {
  qty: number;
}

export interface SaleItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface Sale {
  id: string;
  date: string;
  time: string;
  customer: string;
  items: SaleItem[];
  total: number;
  method: PaymentMethod;
  received: number;
  change: number;
  status?: 'Dibatalkan';
}

export interface Order {
  id: string;
  date: string;
  time: string;
  customer: string;
  items: SaleItem[];
  total: number;
  method: PaymentMethod;
  status: OrderStatus;
}

export interface Expense {
  id: string;
  name: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  note: string;
}

export interface DagangkuDB {
  products: Product[];
  sales: Sale[];
  expenses: Expense[];
  orders: Order[];
}
