"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode, useMemo } from "react";

import { toast } from "@/components/liquid-glass/glass-toast";

const key = "zappale-wishlist-v1";
const changed = "zappale-wishlist-change";
function subscribe(listener: () => void) {
  window.addEventListener(changed, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(changed, listener);
    window.removeEventListener("storage", listener);
  };
}
function read() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}
function parse(raw: string): string[] {
  try {
    const items: unknown = JSON.parse(raw);
    return Array.isArray(items)
      ? [
          ...new Set(
            items.filter(
              (id): id is string => typeof id === "string" && id.length > 0 && id.length < 200,
            ),
          ),
        ]
      : [];
  } catch {
    return [];
  }
}
function toggle(id: string) {
  try {
    const ids = parse(localStorage.getItem(key) ?? "[]");
    const saved = ids.includes(id);
    localStorage.setItem(
      key,
      JSON.stringify(saved ? ids.filter((item) => item !== id) : [...ids, id]),
    );
    window.dispatchEvent(new Event(changed));
    toast(saved ? "Removed from wishlist" : "Saved to wishlist");
  } catch {
    toast.error("Couldn't update wishlist");
  }
}
const Wishlist = createContext<string[]>([]);
export function WishlistProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const ids = useMemo(() => parse(raw), [raw]);
  return <Wishlist.Provider value={ids}>{children}</Wishlist.Provider>;
}
export function useWishlist() {
  return { ids: useContext(Wishlist), toggle };
}
