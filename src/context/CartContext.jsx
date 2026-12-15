import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabaseInsert } from '../lib/supabase';
import { useAuth } from './AuthContext';

const CART_PREFIX = 'nazirabegim_cart_';
const SALES_KEY = 'nazirabegim_sales_v2';
const CartContext = createContext(null);

/** Returns local calendar date as YYYY-MM-DD */
function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createFreshSales(dateKey = getTodayKey(), previousDaily = [0, 0, 0, 0, 0, 0, 0]) {
  return {
    date: dateKey,
    // 6 previous days + today (index 6 = today, always starts from 0 on a new day)
    daily: previousDaily.slice(-7),
    todayOrders: 0,
    byMethod: {
      payme: 0,
      click: 0,
      card: 0,
      cash: 0,
    },
    recent: [],
  };
}

/** Shifts the 7-day history if one or more calendar days have passed and resets today to 0 */
function syncSalesToToday(saved) {
  const today = getTodayKey();
  if (!saved || !saved.date) return createFreshSales(today);
  if (saved.date === today) return saved;

  const prevDate = new Date(`${saved.date}T00:00:00`);
  const currDate = new Date(`${today}T00:00:00`);
  const diffDays = Math.max(1, Math.round((currDate - prevDate) / (24 * 60 * 60 * 1000)));

  const shifted = [...(saved.daily || [0, 0, 0, 0, 0, 0, 0])];
  for (let i = 0; i < Math.min(diffDays, 7); i++) {
    shifted.push(0);
  }
  return createFreshSales(today, shifted.slice(-7));
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const accountKey = user?.id || user?.email?.toLowerCase() || 'guest';
  const cartStorageKey = `${CART_PREFIX}${accountKey}`;

  // Store { key, items } together so switching accounts never leaks the old account's items
  const [cartState, setCartState] = useState(() => ({
    key: cartStorageKey,
    items: readStorage(cartStorageKey, []),
  }));
  const [sales, setSales] = useState(() => syncSalesToToday(readStorage(SALES_KEY, null)));
  const [isOpen, setIsOpen] = useState(false);

  // Switch cart immediately when the logged-in account changes
  useEffect(() => {
    setCartState({
      key: cartStorageKey,
      items: readStorage(cartStorageKey, []),
    });
    setIsOpen(false);
  }, [cartStorageKey]);

  const items = cartState.key === cartStorageKey ? cartState.items : [];

  // Automatically reset to 0 if the page stays open past midnight
  useEffect(() => {
    const timer = setInterval(() => {
      setSales((prev) => syncSalesToToday(prev));
    }, 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (cartState.key !== cartStorageKey) return;
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cartState.items));
    } catch {
      // ignore storage errors
    }
  }, [cartState, cartStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(SALES_KEY, JSON.stringify(sales));
    } catch {
      // ignore storage errors
    }
  }, [sales]);

  const addItem = useCallback(
    (product) => {
      setCartState((prev) => {
        const list = prev.key === cartStorageKey ? prev.items : [];
        const existing = list.find((item) => item.id === product.id);
        const nextItems = existing
          ? list.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item))
          : [...list, { ...product, qty: 1 }];
        return { key: cartStorageKey, items: nextItems };
      });
    },
    [cartStorageKey],
  );

  const updateQty = useCallback(
    (id, delta) => {
      setCartState((prev) => {
        const list = prev.key === cartStorageKey ? prev.items : [];
        const nextItems = list
          .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
          .filter((item) => item.qty > 0);
        return { key: cartStorageKey, items: nextItems };
      });
    },
    [cartStorageKey],
  );

  const removeItem = useCallback(
    (id) => {
      setCartState((prev) => {
        const list = prev.key === cartStorageKey ? prev.items : [];
        return { key: cartStorageKey, items: list.filter((item) => item.id !== id) };
      });
    },
    [cartStorageKey],
  );

  const clearCart = useCallback(() => {
    setCartState({ key: cartStorageKey, items: [] });
  }, [cartStorageKey]);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  /** Record a completed payment into today's Kassa analytics + Supabase `orders` table */
  const recordOrder = useCallback(({ orderNumber, customerName, method, total, time }) => {
    // Sync to Supabase in the background
    supabaseInsert('orders', {
      order_number: orderNumber,
      customer_name: customerName,
      payment_method: method,
      total,
      order_time: time,
    });

    setSales((prev) => {
      const current = syncSalesToToday(prev);
      const nextDaily = [...current.daily];
      nextDaily[nextDaily.length - 1] = (nextDaily[nextDaily.length - 1] || 0) + total;
      return {
        ...current,
        daily: nextDaily,
        todayOrders: current.todayOrders + 1,
        byMethod: {
          ...current.byMethod,
          [method]: (current.byMethod[method] || 0) + total,
        },
        recent: [
          { id: orderNumber, customer: customerName, method, total, time },
          ...current.recent,
        ].slice(0, 5),
      };
    });
  }, []);

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.qty, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.qty, 0), [items]);

  const value = useMemo(
    () => ({
      items,
      sales,
      isOpen,
      totalItems,
      subtotal,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      openCart,
      closeCart,
      recordOrder,
    }),
    [items, sales, isOpen, totalItems, subtotal, addItem, updateQty, removeItem, clearCart, openCart, closeCart, recordOrder],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
