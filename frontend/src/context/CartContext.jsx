import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();
const STORAGE_KEY = 'amge-cart';

const readStored = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStored);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* stockage indisponible */
    }
  }, [items]);

  const add = (p) =>
    setItems((list) =>
      list.some((i) => i._id === p._id)
        ? list
        : [...list, { _id: p._id, name: p.name, price: p.price, imageUrl: p.imageUrl, size: p.size, color: p.color, category: p.category }]
    );
  const remove = (id) => setItems((list) => list.filter((i) => i._id !== id));
  const clear = () => setItems([]);
  const has = (id) => items.some((i) => i._id === id);

  return (
    <CartContext.Provider
      value={{
        items,
        count: items.length,
        has,
        add,
        remove,
        clear,
        open,
        openCart: () => setOpen(true),
        closeCart: () => setOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);