import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "./data";

// ============ CART ============
export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
  color: string;
  notes?: string; // ex: bordado, personalização
}

interface CartStore {
  items: CartItem[];
  wishlist: string[];
  addItem: (product: Product, size: string, color: string, notes?: string) => void;
  removeItem: (productId: string, size: string, color: string) => void;
  updateQty: (productId: string, size: string, color: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  totalItems: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      wishlist: [],

      addItem: (product, size, color, notes) => {
        set((s) => {
          const existing = s.items.find(
            (i) => i.product.id === product.id && i.size === size && i.color === color && i.notes === notes
          );
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.product.id === product.id && i.size === size && i.color === color && i.notes === notes
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            };
          }
          return { items: [...s.items, { product, quantity: 1, size, color, notes }] };
        });
      },

      removeItem: (productId, size, color) => {
        set((s) => ({
          items: s.items.filter(
            (i) => !(i.product.id === productId && i.size === size && i.color === color)
          ),
        }));
      },

      updateQty: (productId, size, color, qty) => {
        if (qty <= 0) {
          get().removeItem(productId, size, color);
          return;
        }
        set((s) => ({
          items: s.items.map((i) =>
            i.product.id === productId && i.size === size && i.color === color
              ? { ...i, quantity: qty }
              : i
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      toggleWishlist: (productId) => {
        set((s) => ({
          wishlist: s.wishlist.includes(productId)
            ? s.wishlist.filter((id) => id !== productId)
            : [...s.wishlist, productId],
        }));
      },

      isInWishlist: (productId) => get().wishlist.includes(productId),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    }),
    { name: "zero-graus-cart" }
  )
);

// ============ SEARCH ============
interface SearchStore {
  isOpen: boolean;
  query: string;
  setIsOpen: (open: boolean) => void;
  setQuery: (q: string) => void;
}

export const useSearchStore = create<SearchStore>()((set) => ({
  isOpen: false,
  query: "",
  setIsOpen: (open) => set({ isOpen: open }),
  setQuery: (q) => set({ query: q }),
}));
