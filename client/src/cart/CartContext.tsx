import { createContext, useContext, useState, type ReactNode } from 'react';
import type { CartItem, Flower } from '../types';

interface CartContextValue {
  items: CartItem[];
  add: (flower: Flower) => void;
  remove: (flowerId: number) => void;
  clear: () => void;
  total: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  function add(flower: Flower) {
    setItems((prev) => {
      const found = prev.find((i) => i.flower.id === flower.id);
      if (found) {
        return prev.map((i) =>
          i.flower.id === flower.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { flower, quantity: 1 }];
    });
  }

  function remove(flowerId: number) {
    setItems((prev) => prev.filter((i) => i.flower.id !== flowerId));
  }

  function clear() {
    setItems([]);
  }

  const total = items.reduce((sum, i) => sum + i.flower.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, clear, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart вне CartProvider');
  return ctx;
}