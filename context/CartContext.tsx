"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";

export interface CartItem {
  id: string;
  name: string;
  category: string;
  priceRangeText: string;
  image?: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  itemCount: number;
  isInCart: (id: string) => boolean;
  decrementQuantity: (id: string) => void;
}

const CartContext = createContext<CartContextType>({
  items: [],
  addToCart: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  itemCount: 0,
  isInCart: () => false,
  decrementQuantity: () => {},
});

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const [loadedUid, setLoadedUid] = useState<string | null | undefined>(undefined);

  const clearLocalStorageCart = () => {
    try {
      localStorage.removeItem("soundwave_cart");
      localStorage.removeItem("soundwave_cart_guest");
      
      // Get all keys to delete first to avoid index shifting/deletion bugs
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("soundwave_cart")) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch (e) {
      console.error("Error clearing cart from localStorage:", e);
    }
  };

  // Load cart ONLY from Firestore when logged in, or local guest storage when guest
  useEffect(() => {
    if (loading) return;

    let active = true;

    const loadCart = async () => {
      if (user) {
        setLoadingCart(true);
        try {
          const { db } = await import("@/lib/firebase");
          const { doc, getDoc } = await import("firebase/firestore");
          const docRef = doc(db, "carts", user.uid);
          const docSnap = await getDoc(docRef);

          if (!active) return;

          if (docSnap.exists()) {
            const data = docSnap.data();
            setItems(data.items || []);
          } else {
            setItems([]);
          }
          setLoadedUid(user.uid);
        } catch (error) {
          console.error("Failed to load cart from Firestore, falling back to local storage:", error);
          if (active) {
            try {
              const stored = localStorage.getItem(`soundwave_cart_${user.uid}`);
              if (stored) {
                setItems(JSON.parse(stored));
              } else {
                setItems([]);
              }
            } catch {
              setItems([]);
            }
            setLoadedUid(user.uid);
          }
        } finally {
          if (active) {
            setLoadingCart(false);
          }
        }
      } else {
        // Guest user or logged out
        if (active) {
          // If we transitioned from a logged-in user to guest (logout), clear everything!
          if (loadedUid !== undefined && loadedUid !== null) {
            clearLocalStorageCart();
            setItems([]);
            setLoadedUid(null);
            setLoadingCart(false);
          } else {
            // Initial guest load on mount
            setLoadingCart(true);
            try {
              const stored = localStorage.getItem("soundwave_cart_guest");
              if (stored) {
                setItems(JSON.parse(stored));
              } else {
                setItems([]);
              }
            } catch {
              setItems([]);
            }
            setLoadedUid(null);
            setLoadingCart(false);
          }
        }
      }
    };

    loadCart();

    return () => {
      active = false;
    };
  }, [user, loading]);

  // Sync to Firestore or localStorage whenever items change
  useEffect(() => {
    if (loadingCart) return;

    const currentUserUid = user ? user.uid : null;
    if (loadedUid !== currentUserUid) return;

    if (user) {
      const syncCartToFirestore = async () => {
        try {
          const { db } = await import("@/lib/firebase");
          const { doc, setDoc } = await import("firebase/firestore");
          await setDoc(
            doc(db, "carts", user.uid),
            {
              userId: user.uid,
              items: items,
              updatedAt: new Date(),
            },
            { merge: true }
          );
        } catch (error) {
          console.error("Failed to sync cart to Firestore:", error);
        } finally {
          try {
            localStorage.setItem(`soundwave_cart_${user.uid}`, JSON.stringify(items));
          } catch (e) {
            console.error("Failed to save cart to localStorage:", e);
          }
        }
      };

      syncCartToFirestore();
    } else {
      try {
        localStorage.setItem("soundwave_cart_guest", JSON.stringify(items));
      } catch (error) {
        console.error("Failed to save guest cart to localStorage:", error);
      }
    }
  }, [items, user, loadingCart, loadedUid]);

  const addToCart = useCallback((item: Omit<CartItem, "quantity">) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const decrementQuantity = useCallback((id: string) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        if (existing.quantity <= 1) {
          return prev.filter((i) => i.id !== id);
        }
        return prev.map((i) =>
          i.id === id ? { ...i, quantity: i.quantity - 1 } : i
        );
      }
      return prev;
    });
  }, []);

  const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);

  const isInCart = useCallback(
    (id: string) => items.some((i) => i.id === id),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, clearCart, itemCount, isInCart, decrementQuantity }}
    >
      {children}
    </CartContext.Provider>
  );
};
