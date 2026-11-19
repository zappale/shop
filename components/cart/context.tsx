"use client";

import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";

import { CartProvider } from "@/lib/cart/client";
import type { CheckoutFallback } from "@/lib/cart/types";

interface CartDrawerContextValue {
  checkoutFallback: CheckoutFallback | null;
  isOverlayOpen: boolean;
  openOverlay: (view?: CartDrawerView) => void;
  setOverlayOpen: (open: boolean) => void;
}

type CartDrawerView = "cart" | CheckoutFallback;

const CartDrawerContext = createContext<CartDrawerContextValue | null>(null);

function CartDrawerProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<CartDrawerView | null>(null);
  const openOverlay = useCallback((nextView: CartDrawerView = "cart") => setView(nextView), []);
  const setOverlayOpen = useCallback((open: boolean) => {
    setView((current) => (open ? (current ?? "cart") : null));
  }, []);

  return (
    <CartDrawerContext.Provider
      value={{
        checkoutFallback: view === "cart" ? null : view,
        isOverlayOpen: view !== null,
        openOverlay,
        setOverlayOpen,
      }}
    >
      {children}
    </CartDrawerContext.Provider>
  );
}

export function useCartDrawer() {
  const context = useContext(CartDrawerContext);
  if (!context) throw new Error("useCartDrawer must be used within CartDrawerProvider");
  return context;
}

interface CartProviderWrapperProps {
  cartData: ComponentProps<typeof CartProvider>["initialData"];
  children: ReactNode;
}

export function CartProviderWrapper({ cartData, children }: CartProviderWrapperProps) {
  return (
    <CartProvider initialData={cartData}>
      <CartDrawerProvider>{children}</CartDrawerProvider>
    </CartProvider>
  );
}
