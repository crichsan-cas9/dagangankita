import { useCallback, useEffect, useState } from 'react';
import type { CartItem, DagangkuDB, Expense, Order, OrderStatus, PaymentMethod, Product } from '../types/pos';
import { createId, formatCurrentTime, getTodayIso } from '../utils/format';
import { dagangkuApi } from '../services/api';

export const SEED_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Nasi Ayam', price: 18000, category: 'Makanan', emoji: '🍗' },
  { id: 'p2', name: 'Mie Goreng', price: 15000, category: 'Makanan', emoji: '🍜' },
  { id: 'p3', name: 'Roti Bakar', price: 12000, category: 'Makanan', emoji: '🍞' },
  { id: 'p4', name: 'Es Teh', price: 5000, category: 'Minuman', emoji: '🧋' },
  { id: 'p5', name: 'Kopi Susu', price: 12000, category: 'Minuman', emoji: '☕' },
  { id: 'p6', name: 'Jus Jeruk', price: 10000, category: 'Minuman', emoji: '🍊' },
];

const EMPTY_DB: DagangkuDB = { products: [], sales: [], expenses: [], orders: [] };

export function useDagangkuStore() {
  const [db, setDb] = useState<DagangkuDB>(EMPTY_DB);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (options: { silent?: boolean } = {}) => {
    if (!options.silent) setLoading(true);
    try {
      const data = await dagangkuApi.getData();
      setDb({
        products: Array.isArray(data.products) ? data.products : [],
        sales: Array.isArray(data.sales) ? data.sales : [],
        expenses: Array.isArray(data.expenses) ? data.expenses : [],
        orders: Array.isArray(data.orders) ? data.orders : [],
      });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tidak dapat memuat data dari Google Sheets.');
    } finally {
      if (!options.silent) setLoading(false);
    }
  }, []);

  // Semua perangkat memakai Google Sheets yang sama. Refresh saat aplikasi
  // dibuka kembali dan secara berkala agar perubahan dari perangkat lain terlihat.
  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh({ silent: true });
    }, 15000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void refresh({ silent: true });
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
    };
  }, [refresh]);

  const runMutation = useCallback(async (operation: () => Promise<unknown>) => {
    try {
      await operation();
      await refresh();
      setError(null);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Operasi gagal.');
      return false;
    }
  }, [refresh]);

  const saveProduct = useCallback(async (input: Omit<Product, 'id'> & { id?: string }) => {
    const product: Product = { ...input, id: input.id || createId(), emoji: input.emoji || '🍽️' };
    return runMutation(() => dagangkuApi.saveProduct(product));
  }, [runMutation]);

  const deleteProduct = useCallback((id: string) =>
    runMutation(() => dagangkuApi.deleteProduct(id)), [runMutation]);

  const recordSale = useCallback(async (params: {
    items: CartItem[]; customer: string; method: PaymentMethod; received: number;
  }) => {
    const total = params.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const id = createId();
    const date = getTodayIso();
    const time = formatCurrentTime();
    const items = params.items.map(({ id: itemId, name, price, qty }) => ({
      id: itemId, name, price, qty,
    }));
    const received = params.method === 'Tunai' ? params.received : total;
    const sale = { id, date, time, customer: params.customer.trim(), items, total,
      method: params.method, received, change: Math.max(0, received - total) };
    const order = { id, date, time, customer: params.customer.trim(), items, total,
      method: params.method, status: 'Baru' as const };
    const ok = await runMutation(() => dagangkuApi.recordSale(sale, order));
    return ok ? id : null;
  }, [runMutation]);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) =>
    runMutation(() => dagangkuApi.updateOrderStatus(orderId, status)), [runMutation]);

  const editOrder = useCallback((order: Order) =>
    runMutation(() => dagangkuApi.updateOrder(order)), [runMutation]);

  const addExpense = useCallback(async (input: Omit<Expense, 'id'>) => {
    const expense: Expense = { ...input, id: createId() };
    return runMutation(() => dagangkuApi.addExpense(expense));
  }, [runMutation]);

  const deleteExpense = useCallback((id: string) =>
    runMutation(() => dagangkuApi.deleteExpense(id)), [runMutation]);

  const restoreDatabase = useCallback(async (incoming: DagangkuDB): Promise<boolean> => {
    if (!incoming || !Array.isArray(incoming.products) || !Array.isArray(incoming.sales) ||
        !Array.isArray(incoming.expenses) || !Array.isArray(incoming.orders)) return false;
    return runMutation(() => dagangkuApi.restoreDatabase(incoming));
  }, [runMutation]);

  return { db, loading, error, refresh, saveProduct, deleteProduct, recordSale,
    updateOrderStatus, editOrder, addExpense, deleteExpense, restoreDatabase };
}
